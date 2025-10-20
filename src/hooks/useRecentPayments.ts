import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRoleFromDB } from "./useUserRoleFromDB";

interface PaymentData {
  id: string;
  amount: number;
  status: string;
  payment_date: string;
  due_date: string;
  payment_for_month: string;
  tenant_id: string;
  lease_id: string;
  tenant_name?: string;
  unit_number?: string;
}

export function useRecentPayments(limit: number = 10) {
  const { user } = useAuth();
  const { role } = useUserRoleFromDB();
  const [payments, setPayments] = useState<PaymentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPayments = async () => {
    if (!user || !role) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch payments first
      let paymentsQuery = supabase
        .from('payments')
        .select('*')
        .order('payment_date', { ascending: false })
        .limit(limit);

      const { data: paymentsData, error: paymentsError } = await paymentsQuery;
      
      if (paymentsError) throw paymentsError;
      if (!paymentsData || paymentsData.length === 0) {
        setPayments([]);
        setLoading(false);
        return;
      }

      // Fetch related data for each payment
      const enrichedPayments = await Promise.all(
        paymentsData.map(async (payment: any) => {
          // Get tenant name
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', payment.tenant_id)
            .single();

          // Get unit info via lease
          const { data: lease } = await supabase
            .from('leases')
            .select('unit_id')
            .eq('id', payment.lease_id)
            .single();

          let unitNumber = 'N/A';
          let propertyId = null;

          if (lease) {
            const { data: unit } = await supabase
              .from('units')
              .select('unit_number, property_id')
              .eq('id', lease.unit_id)
              .single();

            if (unit) {
              unitNumber = unit.unit_number;
              propertyId = unit.property_id;
            }
          }

          return {
            ...payment,
            tenant_name: profile?.full_name,
            unit_number: unitNumber,
            property_id: propertyId
          };
        })
      );

      // If manager, filter by their properties
      if (role === "manager") {
        const { data: propertyIds } = await supabase
          .rpc('get_user_properties', { _user_id: user.id });
        
        if (!propertyIds || propertyIds.length === 0) {
          setPayments([]);
          setLoading(false);
          return;
        }

        const filteredPayments = enrichedPayments.filter((payment: any) => 
          propertyIds.includes(payment.property_id)
        );

        setPayments(filteredPayments);
      } else {
        setPayments(enrichedPayments);
      }
    } catch (err: any) {
      console.error("Error fetching payments:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (role) {
      fetchPayments();
    }
  }, [user, role]);

  return { payments, loading, error, refetch: fetchPayments };
}
