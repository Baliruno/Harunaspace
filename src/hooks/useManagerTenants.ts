import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRoleFromDB } from "./useUserRoleFromDB";

export interface TenantData {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  unit_number: string;
  unit_id: string;
  property_name: string;
  property_id: string;
  monthly_rent: number;
  lease_end: string;
  payment_status: string;
  lease_id?: string;
}

export function useManagerTenants() {
  const { user } = useAuth();
  const { role } = useUserRoleFromDB();

  return useQuery({
    queryKey: ["manager-tenants", user?.id, role],
    queryFn: async () => {
      if (!user || !role) return [];

      let propertyIds: string[] = [];

      // Get property IDs based on role
      if (role === "admin") {
        // Admins see all properties
        const { data: allProperties } = await supabase
          .from('properties')
          .select('id');
        propertyIds = (allProperties || []).map(p => p.id);
      } else if (role === "manager") {
        // Managers see only their assigned properties
        const { data, error } = await supabase
          .rpc('get_user_properties', { _user_id: user.id });
        
        if (error) throw error;
        propertyIds = data || [];
      } else {
        return [];
      }

      if (propertyIds.length === 0) return [];

      // Fetch tenants from units in these properties
      const { data: units, error: unitsError } = await supabase
        .from('units')
        .select(`
          id,
          unit_number,
          monthly_rent,
          current_tenant_id,
          property_id,
          properties!inner(name)
        `)
        .in('property_id', propertyIds)
        .not('current_tenant_id', 'is', null);

      if (unitsError) throw unitsError;

      // Get tenant profiles and lease info
      const tenantIds = units?.map(u => u.current_tenant_id).filter(Boolean) || [];
      
      if (tenantIds.length === 0) return [];

      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, email, phone')
        .in('id', tenantIds);

      if (profilesError) throw profilesError;

      // Get active leases
      const { data: leases, error: leasesError } = await supabase
        .from('leases')
        .select('id, tenant_id, end_date, status')
        .in('tenant_id', tenantIds)
        .eq('status', 'active');

      if (leasesError) throw leasesError;

      // Get latest payment status with billing period
      const { data: payments, error: paymentsError } = await supabase
        .from('payments')
        .select('tenant_id, status, payment_date, billing_period_start, billing_period_end')
        .in('tenant_id', tenantIds)
        .order('payment_date', { ascending: false });

      if (paymentsError) throw paymentsError;

      const currentDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

      // Combine all data
      const tenantsData: TenantData[] = (units || []).map(unit => {
        const profile = profiles?.find(p => p.id === unit.current_tenant_id);
        const lease = leases?.find(l => l.tenant_id === unit.current_tenant_id);
        const latestPayment = payments?.find(p => p.tenant_id === unit.current_tenant_id);

        // Calculate payment status based on billing period
        let paymentStatus = 'pending';
        if (latestPayment?.billing_period_end) {
          if (latestPayment.billing_period_end >= currentDate) {
            // Current date is within or before billing period end
            paymentStatus = latestPayment.status;
          } else {
            // Billing period has ended, tenant needs to pay again
            paymentStatus = 'overdue';
          }
        } else if (latestPayment) {
          // Old payment without billing period, use existing status
          paymentStatus = latestPayment.status;
        }

        return {
          id: unit.current_tenant_id!,
          full_name: profile?.full_name || 'Unknown',
          email: profile?.email || '',
          phone: profile?.phone || null,
          unit_number: unit.unit_number,
          unit_id: unit.id,
          property_name: (unit.properties as any)?.name || 'Unknown',
          property_id: unit.property_id,
          monthly_rent: Number(unit.monthly_rent),
          lease_end: lease?.end_date || '',
          payment_status: paymentStatus,
          lease_id: lease?.id
        };
      });

      return tenantsData;
    },
    enabled: !!user && !!role,
  });
}
