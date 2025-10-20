import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRoleFromDB } from "./useUserRoleFromDB";

interface PropertyData {
  id: string;
  name: string;
  location: string;
  property_type: string;
  total_units: number;
  description: string | null;
  image_url: string | null;
  manager_name?: string;
  occupied_units?: number;
  monthly_revenue?: number;
  avg_rent?: number;
}

export function useManagerProperties() {
  const { user } = useAuth();
  const { role } = useUserRoleFromDB();
  const [properties, setProperties] = useState<PropertyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProperties = async () => {
    if (!user || !role) return;

    try {
      setLoading(true);
      setError(null);

      let propertiesData;

      // Admins see all properties, managers see only their assigned properties
      if (role === "admin") {
        const { data, error: propertiesError } = await supabase
          .from('properties')
          .select('*')
          .order('name');

        if (propertiesError) throw propertiesError;
        propertiesData = data;
      } else if (role === "manager") {
        // Get manager's assigned property IDs using the database function
        const { data: propertyIds, error: idsError } = await supabase
          .rpc('get_user_properties', { _user_id: user.id });

        if (idsError) throw idsError;

        if (!propertyIds || propertyIds.length === 0) {
          setProperties([]);
          setLoading(false);
          return;
        }

        // Fetch properties for those IDs
        const { data, error: propertiesError } = await supabase
          .from('properties')
          .select('*')
          .in('id', propertyIds)
          .order('name');

        if (propertiesError) throw propertiesError;
        propertiesData = data;
      } else {
        // Tenants or other roles don't see properties list
        setProperties([]);
        setLoading(false);
        return;
      }

      // Enrich properties with stats
      const enrichedProperties = await Promise.all(
        (propertiesData || []).map(async (property) => {
          // Get manager
          const { data: managers } = await supabase
            .from('property_managers')
            .select('manager_id')
            .eq('property_id', property.id)
            .limit(1);

          let managerName = undefined;
          if (managers && managers.length > 0) {
            const { data: profileData } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', managers[0].manager_id)
              .single();
            managerName = profileData?.full_name;
          }

          // Get units stats
          const { data: unitsData } = await supabase
            .from('units')
            .select('status, monthly_rent')
            .eq('property_id', property.id);

          const occupiedUnits = (unitsData || []).filter(u => u.status === 'occupied').length;
          const avgRent = unitsData && unitsData.length > 0
            ? unitsData.reduce((sum, u) => sum + Number(u.monthly_rent || 0), 0) / unitsData.length
            : 0;

          // Calculate revenue from actual payments in the current month
          const now = new Date();
          const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
          const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();

          const { data: paymentsData } = await supabase
            .from('payments')
            .select('amount, leases!inner(unit_id, units!inner(property_id))')
            .eq('leases.units.property_id', property.id)
            .eq('status', 'paid')
            .gte('payment_date', firstDayOfMonth)
            .lte('payment_date', lastDayOfMonth);

          const monthlyRevenue = (paymentsData || [])
            .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

          return {
            ...property,
            manager_name: managerName,
            occupied_units: occupiedUnits,
            monthly_revenue: monthlyRevenue,
            avg_rent: avgRent
          };
        })
      );

      setProperties(enrichedProperties);
    } catch (err: any) {
      console.error("Error fetching manager properties:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (role) {
      fetchProperties();
    }
  }, [user, role]);

  return { properties, loading, error, refetch: fetchProperties };
}
