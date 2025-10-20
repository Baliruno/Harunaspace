import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear, format } from "date-fns";

export type ReportPeriod = {
  label: string;
  value: string;
  startDate: Date;
  endDate: Date;
};

interface FinancialReportData {
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  collectionRate: number;
  propertyRevenue: Array<{ property: string; amount: number; percentage: number }>;
  expensesByCategory: Array<{ category: string; amount: number; percentage: number }>;
  recentTransactions: Array<{
    date: string;
    description: string;
    type: "revenue" | "expense";
    amount: number;
  }>;
}

export function useFinancialReportData(period: ReportPeriod | null) {
  const [data, setData] = useState<FinancialReportData>({
    totalRevenue: 0,
    totalExpenses: 0,
    netIncome: 0,
    collectionRate: 0,
    propertyRevenue: [],
    expensesByCategory: [],
    recentTransactions: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!period) return;
    fetchFinancialData(period.startDate, period.endDate);
  }, [period]);

  const fetchFinancialData = async (startDate: Date, endDate: Date) => {
    try {
      setLoading(true);

      // Fetch payments (revenue) in the period
      const { data: payments, error: paymentsError } = await supabase
        .from('payments')
        .select(`
          amount,
          payment_date,
          tenant_id,
          leases (
            units (
              property_id,
              properties (name)
            )
          )
        `)
        .eq('status', 'paid')
        .gte('payment_date', startDate.toISOString())
        .lte('payment_date', endDate.toISOString());

      if (paymentsError) throw paymentsError;

      // Fetch tenant profiles for payments
      const tenantIds = [...new Set((payments || []).map(p => p.tenant_id))];
      const { data: tenants } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', tenantIds);

      const tenantMap = new Map(tenants?.map(t => [t.id, t.full_name]) || []);

      // Fetch expenses in the period
      const { data: expenses, error: expensesError } = await supabase
        .from('expenses')
        .select(`
          amount,
          category,
          description,
          expense_date,
          properties (name)
        `)
        .gte('expense_date', format(startDate, 'yyyy-MM-dd'))
        .lte('expense_date', format(endDate, 'yyyy-MM-dd'));

      if (expensesError) throw expensesError;

      // Calculate total revenue
      const totalRevenue = (payments || []).reduce((sum, p) => sum + Number(p.amount), 0);

      // Calculate revenue by property
      const revenueByProperty = new Map<string, number>();
      (payments || []).forEach(p => {
        const propertyName = p.leases?.units?.properties?.name || 'Unknown';
        revenueByProperty.set(
          propertyName,
          (revenueByProperty.get(propertyName) || 0) + Number(p.amount)
        );
      });

      const propertyRevenue = Array.from(revenueByProperty.entries())
        .map(([property, amount]) => ({
          property,
          amount,
          percentage: totalRevenue > 0 ? Math.round((amount / totalRevenue) * 100) : 0
        }))
        .sort((a, b) => b.amount - a.amount);

      // Calculate total expenses
      const totalExpenses = (expenses || []).reduce((sum, e) => sum + Number(e.amount), 0);

      // Calculate expenses by category
      const expensesByCategory = new Map<string, number>();
      (expenses || []).forEach(e => {
        const category = e.category || 'Other';
        expensesByCategory.set(
          category,
          (expensesByCategory.get(category) || 0) + Number(e.amount)
        );
      });

      const expensesBreakdown = Array.from(expensesByCategory.entries())
        .map(([category, amount]) => ({
          category,
          amount,
          percentage: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0
        }))
        .sort((a, b) => b.amount - a.amount);

      // Calculate net income
      const netIncome = totalRevenue - totalExpenses;

      // Get occupancy rate
      const { data: units } = await supabase
        .from('units')
        .select('status');

      const totalUnits = units?.length || 0;
      const occupiedUnits = (units || []).filter(u => u.status === 'occupied').length;
      const collectionRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

      // Combine and sort recent transactions
      const recentTransactions = [
        ...(payments || []).slice(0, 10).map(p => ({
          date: format(new Date(p.payment_date), 'MMM dd, yyyy'),
          description: `Payment from ${tenantMap.get(p.tenant_id) || 'Unknown'}`,
          type: 'revenue' as const,
          amount: Number(p.amount)
        })),
        ...(expenses || []).slice(0, 10).map(e => ({
          date: format(new Date(e.expense_date), 'MMM dd, yyyy'),
          description: `${e.category} - ${e.description}`,
          type: 'expense' as const,
          amount: Number(e.amount)
        }))
      ]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 10);

      setData({
        totalRevenue,
        totalExpenses,
        netIncome,
        collectionRate,
        propertyRevenue,
        expensesByCategory: expensesBreakdown,
        recentTransactions,
      });
    } catch (error) {
      console.error('Error fetching financial data:', error);
    } finally {
      setLoading(false);
    }
  };

  return { ...data, loading };
}

// Detailed report interfaces
export interface DetailedPayment {
  propertyName: string;
  propertyLocation: string;
  unitNumber: string;
  unitType: string;
  tenantName: string;
  tenantPhone: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  transactionRef: string;
  status: string;
  paymentForMonth: string;
  dueDate: string;
  billingPeriod: string;
}

export interface DetailedExpense {
  propertyName: string;
  propertyLocation: string;
  category: string;
  description: string;
  amount: number;
  expenseDate: string;
  endDate: string | null;
  isRecurring: boolean;
  receiptUrl: string | null;
  createdBy: string;
  createdAt: string;
}

export interface DetailedFinancialReportData extends FinancialReportData {
  detailedPayments: DetailedPayment[];
  detailedExpenses: DetailedExpense[];
}

// Hook for detailed financial report data
export function useDetailedFinancialReportData(period: ReportPeriod | null) {
  const [data, setData] = useState<DetailedFinancialReportData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!period) return;
    fetchDetailedFinancialData(period.startDate, period.endDate);
  }, [period]);

  const fetchDetailedFinancialData = async (startDate: Date, endDate: Date) => {
    try {
      setLoading(true);

      // Fetch detailed payments with all related data
      const { data: payments, error: paymentsError } = await supabase
        .from('payments')
        .select(`
          amount,
          payment_date,
          payment_method,
          transaction_reference,
          status,
          payment_for_month,
          due_date,
          billing_period_start,
          billing_period_end,
          tenant_id,
          leases (
            units (
              unit_number,
              unit_type,
              property_id,
              properties (name, location)
            )
          )
        `)
        .eq('status', 'paid')
        .gte('payment_date', startDate.toISOString())
        .lte('payment_date', endDate.toISOString())
        .order('payment_date', { ascending: false });

      if (paymentsError) throw paymentsError;

      // Fetch tenant profiles
      const tenantIds = [...new Set((payments || []).map(p => p.tenant_id))];
      const { data: tenants } = await supabase
        .from('profiles')
        .select('id, full_name, phone')
        .in('id', tenantIds);

      const tenantMap = new Map(tenants?.map(t => [t.id, t]) || []);

      // Fetch detailed expenses with all related data
      const { data: expenses, error: expensesError } = await supabase
        .from('expenses')
        .select(`
          amount,
          category,
          description,
          expense_date,
          end_date,
          receipt_url,
          created_by,
          created_at,
          properties (name, location)
        `)
        .gte('expense_date', format(startDate, 'yyyy-MM-dd'))
        .lte('expense_date', format(endDate, 'yyyy-MM-dd'))
        .order('expense_date', { ascending: false });

      if (expensesError) throw expensesError;

      // Fetch creator profiles for expenses
      const creatorIds = [...new Set((expenses || []).map(e => e.created_by))];
      const { data: creators } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', creatorIds);

      const creatorMap = new Map(creators?.map(c => [c.id, c.full_name]) || []);

      // Process detailed payments
      const detailedPayments: DetailedPayment[] = (payments || []).map(p => {
        const tenant = tenantMap.get(p.tenant_id);
        const property = p.leases?.units?.properties;
        const unit = p.leases?.units;
        
        return {
          propertyName: property?.name || 'Unknown',
          propertyLocation: property?.location || 'Unknown',
          unitNumber: unit?.unit_number || 'N/A',
          unitType: unit?.unit_type || 'N/A',
          tenantName: tenant?.full_name || 'Unknown',
          tenantPhone: tenant?.phone || 'N/A',
          amount: Number(p.amount),
          paymentDate: format(new Date(p.payment_date), 'MMM dd, yyyy'),
          paymentMethod: p.payment_method || 'N/A',
          transactionRef: p.transaction_reference || 'N/A',
          status: p.status || 'N/A',
          paymentForMonth: p.payment_for_month || 'N/A',
          dueDate: p.due_date ? format(new Date(p.due_date), 'MMM dd, yyyy') : 'N/A',
          billingPeriod: p.billing_period_start && p.billing_period_end
            ? `${format(new Date(p.billing_period_start), 'MMM dd')} - ${format(new Date(p.billing_period_end), 'MMM dd, yyyy')}`
            : 'N/A',
        };
      });

      // Process detailed expenses
      const detailedExpenses: DetailedExpense[] = (expenses || []).map(e => ({
        propertyName: e.properties?.name || 'Unknown',
        propertyLocation: e.properties?.location || 'Unknown',
        category: e.category || 'Other',
        description: e.description || '',
        amount: Number(e.amount),
        expenseDate: format(new Date(e.expense_date), 'MMM dd, yyyy'),
        endDate: e.end_date ? format(new Date(e.end_date), 'MMM dd, yyyy') : null,
        isRecurring: !!e.end_date,
        receiptUrl: e.receipt_url,
        createdBy: creatorMap.get(e.created_by) || 'Unknown',
        createdAt: format(new Date(e.created_at), 'MMM dd, yyyy HH:mm'),
      }));

      // Calculate summary data
      const totalRevenue = detailedPayments.reduce((sum, p) => sum + p.amount, 0);
      const totalExpenses = detailedExpenses.reduce((sum, e) => sum + e.amount, 0);

      // Group revenue by property
      const revenueByProperty = new Map<string, number>();
      detailedPayments.forEach(p => {
        revenueByProperty.set(
          p.propertyName,
          (revenueByProperty.get(p.propertyName) || 0) + p.amount
        );
      });

      const propertyRevenue = Array.from(revenueByProperty.entries())
        .map(([property, amount]) => ({
          property,
          amount,
          percentage: totalRevenue > 0 ? Math.round((amount / totalRevenue) * 100) : 0
        }))
        .sort((a, b) => b.amount - a.amount);

      // Group expenses by category
      const expensesByCategory = new Map<string, number>();
      detailedExpenses.forEach(e => {
        expensesByCategory.set(
          e.category,
          (expensesByCategory.get(e.category) || 0) + e.amount
        );
      });

      const expensesBreakdown = Array.from(expensesByCategory.entries())
        .map(([category, amount]) => ({
          category,
          amount,
          percentage: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0
        }))
        .sort((a, b) => b.amount - a.amount);

      // Get occupancy rate
      const { data: units } = await supabase
        .from('units')
        .select('status');

      const totalUnits = units?.length || 0;
      const occupiedUnits = (units || []).filter(u => u.status === 'occupied').length;
      const collectionRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

      // Recent transactions for summary
      const recentTransactions = [
        ...detailedPayments.slice(0, 10).map(p => ({
          date: p.paymentDate,
          description: `Payment from ${p.tenantName}`,
          type: 'revenue' as const,
          amount: p.amount
        })),
        ...detailedExpenses.slice(0, 10).map(e => ({
          date: e.expenseDate,
          description: `${e.category} - ${e.description}`,
          type: 'expense' as const,
          amount: e.amount
        }))
      ]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 10);

      setData({
        totalRevenue,
        totalExpenses,
        netIncome: totalRevenue - totalExpenses,
        collectionRate,
        propertyRevenue,
        expensesByCategory: expensesBreakdown,
        recentTransactions,
        detailedPayments,
        detailedExpenses,
      });
    } catch (error) {
      console.error('Error fetching detailed financial data:', error);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading };
}

// Helper to generate report periods
export function generateReportPeriods(): ReportPeriod[] {
  const now = new Date();
  const periods: ReportPeriod[] = [];

  // Current month
  periods.push({
    label: format(now, 'MMMM yyyy'),
    value: format(now, 'yyyy-MM'),
    startDate: startOfMonth(now),
    endDate: endOfMonth(now),
  });

  // Previous 11 months
  for (let i = 1; i <= 11; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    periods.push({
      label: format(date, 'MMMM yyyy'),
      value: format(date, 'yyyy-MM'),
      startDate: startOfMonth(date),
      endDate: endOfMonth(date),
    });
  }

  // Current quarter
  periods.push({
    label: `Q${Math.floor(now.getMonth() / 3) + 1} ${now.getFullYear()}`,
    value: `${now.getFullYear()}-Q${Math.floor(now.getMonth() / 3) + 1}`,
    startDate: startOfQuarter(now),
    endDate: endOfQuarter(now),
  });

  // Current year
  periods.push({
    label: `Year ${now.getFullYear()}`,
    value: `${now.getFullYear()}`,
    startDate: startOfYear(now),
    endDate: endOfYear(now),
  });

  // Previous year
  const prevYear = new Date(now.getFullYear() - 1, 0, 1);
  periods.push({
    label: `Year ${prevYear.getFullYear()}`,
    value: `${prevYear.getFullYear()}`,
    startDate: startOfYear(prevYear),
    endDate: endOfYear(prevYear),
  });

  return periods;
}
