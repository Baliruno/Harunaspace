import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRoleFromDB } from "./useUserRoleFromDB";

export interface Property {
  id: string;
  name: string;
  location: string;
  property_type: string;
  total_units: number;
  description: string | null;
  image_url: string | null;
  units?: Array<{
    id: string;
    status: string;
    monthly_rent: number;
  }>;
}

export function useProperties() {
  const { user } = useAuth();
  const { role } = useUserRoleFromDB();

  return useQuery({
    queryKey: ["properties", user?.id, role],
    queryFn: async () => {
      if (!user || !role) return [];

      // Admins see all properties
      if (role === "admin") {
        const { data, error } = await supabase
          .from("properties")
          .select(`
            *,
            units(id, status, monthly_rent)
          `)
          .order("name");

        if (error) throw error;
        return data as Property[];
      } 
      
      // Managers see only assigned properties
      if (role === "manager") {
        const { data: propertyIds, error: idsError } = await supabase
          .rpc('get_user_properties', { _user_id: user.id });

        if (idsError) throw idsError;

        if (!propertyIds || propertyIds.length === 0) return [];

        const { data, error } = await supabase
          .from("properties")
          .select(`
            *,
            units(id, status, monthly_rent)
          `)
          .in('id', propertyIds)
          .order("name");

        if (error) throw error;
        return data as Property[];
      }

      // Other roles don't see properties
      return [];
    },
    enabled: !!user && !!role,
  });
}

export function usePropertyStats(properties: Property[] | undefined) {
  if (!properties) return { totalUnits: 0, occupied: 0, vacant: 0, occupancyRate: 0 };

  const stats = properties.reduce(
    (acc, property) => {
      const units = property.units || [];
      const occupied = units.filter((u) => u.status === "occupied").length;
      const vacant = units.filter((u) => u.status === "vacant").length;

      return {
        totalUnits: acc.totalUnits + units.length,
        occupied: acc.occupied + occupied,
        vacant: acc.vacant + vacant,
      };
    },
    { totalUnits: 0, occupied: 0, vacant: 0 }
  );

  const occupancyRate = stats.totalUnits > 0
    ? Math.round((stats.occupied / stats.totalUnits) * 100)
    : 0;

  return { ...stats, occupancyRate };
}
