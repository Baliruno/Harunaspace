import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  role: string;
  properties?: string[];
}

export function useUsers() {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch all profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('full_name');

      if (profilesError) throw profilesError;

      // Fetch all user roles
      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role');

      if (rolesError) throw rolesError;

      // Create a map of user_id to highest priority role
      const roleMap = new Map();
      const rolePriority: { [key: string]: number } = {
        'admin': 1,
        'manager': 2,
        'support_staff': 3,
        'tenant': 4
      };
      
      roles?.forEach(r => {
        const existingRole = roleMap.get(r.user_id);
        if (!existingRole || rolePriority[r.role] < rolePriority[existingRole]) {
          roleMap.set(r.user_id, r.role);
        }
      });

      // For each user, if they're a manager, fetch their properties
      const usersWithRoles = await Promise.all(
        (profiles || []).map(async (profile: any) => {
          const role = roleMap.get(profile.id) || 'tenant';
          
          let properties: string[] = [];
          if (role === 'manager') {
            const { data: assignments } = await supabase
              .from('property_managers')
              .select('property_id, properties (name)')
              .eq('manager_id', profile.id);
            
            properties = (assignments || []).map((a: any) => a.properties?.name).filter(Boolean);
          }

          return {
            id: profile.id,
            email: profile.email,
            full_name: profile.full_name,
            phone: profile.phone,
            avatar_url: profile.avatar_url,
            role,
            properties
          };
        })
      );

      setUsers(usersWithRoles);
    } catch (err: any) {
      console.error("Error fetching users:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [user]);

  return { users, loading, error, refetch: fetchUsers };
}
