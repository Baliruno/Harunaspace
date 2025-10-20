import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRoleFromDB } from "./useUserRoleFromDB";

export interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  submitted_at: string;
  tenant_id: string;
  unit_id: string;
  assigned_to: string | null;
  tenant_name: string;
  unit_number: string;
  property_name: string;
  property_id: string;
}

export function useManagerMaintenanceRequests() {
  const { user } = useAuth();
  const { role } = useUserRoleFromDB();

  return useQuery({
    queryKey: ["manager-maintenance", user?.id, role],
    queryFn: async () => {
      if (!user || !role) return [];

      let propertyIds: string[] = [];

      // Get property IDs based on role
      if (role === "admin") {
        const { data: allProperties } = await supabase
          .from('properties')
          .select('id');
        propertyIds = (allProperties || []).map(p => p.id);
      } else if (role === "manager") {
        const { data, error } = await supabase
          .rpc('get_user_properties', { _user_id: user.id });
        
        if (error) throw error;
        propertyIds = data || [];
      } else {
        return [];
      }

      if (propertyIds.length === 0) return [];

      // Fetch maintenance requests from units in these properties
      const { data: requests, error: requestsError } = await supabase
        .from('maintenance_requests')
        .select(`
          *,
          units!inner(
            id,
            unit_number,
            property_id,
            properties!inner(name)
          ),
          profiles!maintenance_requests_tenant_id_fkey(full_name)
        `)
        .in('units.property_id', propertyIds)
        .order('submitted_at', { ascending: false });

      if (requestsError) throw requestsError;

      const maintenanceData: MaintenanceRequest[] = (requests || []).map(req => ({
        id: req.id,
        title: req.title,
        description: req.description,
        priority: req.priority,
        status: req.status,
        submitted_at: req.submitted_at,
        tenant_id: req.tenant_id,
        unit_id: req.unit_id,
        assigned_to: req.assigned_to,
        tenant_name: (req.profiles as any)?.full_name || 'Unknown',
        unit_number: (req.units as any)?.unit_number || 'Unknown',
        property_name: (req.units as any)?.properties?.name || 'Unknown',
        property_id: (req.units as any)?.property_id || ''
      }));

      return maintenanceData;
    },
    enabled: !!user && !!role,
  });
}
