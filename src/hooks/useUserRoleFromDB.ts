import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

type DBUserRole = "admin" | "manager" | "tenant" | "support_staff";

export function useUserRoleFromDB() {
  const { user } = useAuth();
  const [role, setRole] = useState<DBUserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setRole(null);
      setLoading(false);
      return;
    }

    const fetchUserRole = async () => {
      try {
        // Use the database function to get the highest priority role
        const { data, error } = await supabase.rpc('get_user_role', {
          _user_id: user.id
        });

        if (error) throw error;
        
        setRole(data as DBUserRole);
      } catch (error) {
        console.error("Error fetching user role:", error);
        setRole("tenant"); // Default to tenant if error
      } finally {
        setLoading(false);
      }
    };

    fetchUserRole();
  }, [user]);

  const getDashboardPath = () => {
    switch (role) {
      case "admin":
        return "/admin-dashboard";
      case "manager":
        return "/manager-dashboard";
      case "tenant":
      default:
        return "/tenant-dashboard";
    }
  };

  return { role, loading, getDashboardPath };
}
