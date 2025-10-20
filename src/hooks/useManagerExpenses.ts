import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRoleFromDB } from "./useUserRoleFromDB";

export interface Expense {
  id: string;
  property_id: string;
  property_name: string;
  category: string;
  amount: number;
  description: string;
  expense_date: string;
  end_date: string | null;
  receipt_url: string | null;
  created_by: string;
  created_at: string;
}

export function useManagerExpenses() {
  const { user } = useAuth();
  const { role } = useUserRoleFromDB();

  return useQuery({
    queryKey: ["manager-expenses", user?.id, role],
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

      // Fetch expenses from these properties
      const { data: expenses, error: expensesError } = await supabase
        .from('expenses')
        .select(`
          *,
          properties!inner(name)
        `)
        .in('property_id', propertyIds)
        .order('expense_date', { ascending: false });

      if (expensesError) throw expensesError;

      const expensesData: Expense[] = (expenses || []).map(exp => ({
        id: exp.id,
        property_id: exp.property_id,
        property_name: (exp.properties as any)?.name || 'Unknown',
        category: exp.category,
        amount: Number(exp.amount),
        description: exp.description,
        expense_date: exp.expense_date,
        end_date: exp.end_date,
        receipt_url: exp.receipt_url,
        created_by: exp.created_by,
        created_at: exp.created_at
      }));

      return expensesData;
    },
    enabled: !!user && !!role,
  });
}
