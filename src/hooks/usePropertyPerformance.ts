import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface PropertyPerformance {
  id: string;
  name: string;
  occupancyRate: number;
  monthlyRevenue: number;
  revenueGrowth: number;
}

export function usePropertyPerformance() {
  const [topProperties, setTopProperties] = useState<PropertyPerformance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPropertyPerformance();
  }, []);

  const fetchPropertyPerformance = async () => {
    try {
      setLoading(true);

      // Fetch all properties with units
      const { data: properties, error: propertiesError } = await supabase
        .from('properties')
        .select(`
          id,
          name,
          total_units,
          units (
            id,
            status,
            monthly_rent
          )
        `);

      if (propertiesError) throw propertiesError;

      // Get current month's payments for each property
      const currentDate = new Date();
      const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

      const performanceData = await Promise.all(
        (properties || []).map(async (property: any) => {
          const occupiedUnits = (property.units || []).filter((u: any) => u.status === 'occupied').length;
          const occupancyRate = property.total_units > 0 
            ? Math.round((occupiedUnits / property.total_units) * 100) 
            : 0;

          // Calculate monthly revenue from payments
          const { data: payments } = await supabase
            .from('payments')
            .select('amount')
            .in('lease_id', 
              await supabase
                .from('leases')
                .select('id')
                .in('unit_id', (property.units || []).map((u: any) => u.id))
                .then(res => (res.data || []).map(l => l.id))
            )
            .gte('payment_date', firstDayOfMonth.toISOString())
            .lte('payment_date', lastDayOfMonth.toISOString())
            .eq('status', 'paid');

          const monthlyRevenue = (payments || []).reduce((sum, p) => sum + Number(p.amount), 0);

          // Calculate previous month revenue for growth
          const firstDayOfPrevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
          const lastDayOfPrevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);

          const { data: prevPayments } = await supabase
            .from('payments')
            .select('amount')
            .in('lease_id', 
              await supabase
                .from('leases')
                .select('id')
                .in('unit_id', (property.units || []).map((u: any) => u.id))
                .then(res => (res.data || []).map(l => l.id))
            )
            .gte('payment_date', firstDayOfPrevMonth.toISOString())
            .lte('payment_date', lastDayOfPrevMonth.toISOString())
            .eq('status', 'paid');

          const prevMonthRevenue = (prevPayments || []).reduce((sum, p) => sum + Number(p.amount), 0);
          const revenueGrowth = prevMonthRevenue > 0 
            ? Math.round(((monthlyRevenue - prevMonthRevenue) / prevMonthRevenue) * 100) 
            : 0;

          return {
            id: property.id,
            name: property.name,
            occupancyRate,
            monthlyRevenue,
            revenueGrowth
          };
        })
      );

      // Sort by revenue and get top 3
      const sorted = performanceData
        .sort((a, b) => b.monthlyRevenue - a.monthlyRevenue)
        .slice(0, 3);

      setTopProperties(sorted);
    } catch (error) {
      console.error('Error fetching property performance:', error);
    } finally {
      setLoading(false);
    }
  };

  return { topProperties, loading };
}
