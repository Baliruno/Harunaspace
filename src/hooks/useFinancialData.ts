import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface PropertyRevenue {
  property: string;
  amount: number;
  percentage: number;
}

export interface ExpenseCategory {
  category: string;
  amount: number;
  percentage: number;
}

export interface Transaction {
  date: string;
  description: string;
  type: "revenue" | "expense";
  amount: number;
}

export interface FinancialSummary {
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  collectionRate: number;
  revenueChange: number;
  expensesChange: number;
}

export const useFinancialData = (startDate?: Date, endDate?: Date) => {
  const [loading, setLoading] = useState(true);
  const [propertyRevenue, setPropertyRevenue] = useState<PropertyRevenue[]>([]);
  const [expensesByCategory, setExpensesByCategory] = useState<ExpenseCategory[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<FinancialSummary>({
    totalRevenue: 0,
    totalExpenses: 0,
    netIncome: 0,
    collectionRate: 0,
    revenueChange: 0,
    expensesChange: 0,
  });

  useEffect(() => {
    const fetchFinancialData = async () => {
      setLoading(true);
      try {
        // Fetch all properties with units
        const { data: properties, error: propsError } = await supabase
          .from("properties")
          .select("id, name, units(monthly_rent, status)");

        if (propsError) throw propsError;

        // Calculate revenue by property
        const revenueByProperty: PropertyRevenue[] = [];
        let totalRevenue = 0;

        properties?.forEach((property) => {
          const occupiedUnits = property.units?.filter(
            (unit: any) => unit.status === "occupied"
          ) || [];
          const propertyRevenue = occupiedUnits.reduce(
            (sum: number, unit: any) => sum + (unit.monthly_rent || 0),
            0
          );
          
          if (propertyRevenue > 0) {
            revenueByProperty.push({
              property: property.name,
              amount: propertyRevenue,
              percentage: 0, // Will calculate after total
            });
          }
          totalRevenue += propertyRevenue;
        });

        // Calculate percentages
        revenueByProperty.forEach((item) => {
          item.percentage = totalRevenue > 0 ? Math.round((item.amount / totalRevenue) * 100) : 0;
        });

        // Sort by amount descending
        revenueByProperty.sort((a, b) => b.amount - a.amount);

        // Fetch expenses
        const { data: expenses, error: expError } = await supabase
          .from("expenses")
          .select("*, properties(name)")
          .order("expense_date", { ascending: false });

        if (expError) throw expError;

        // Calculate total expenses
        const totalExpenses = expenses?.reduce(
          (sum, exp) => sum + (exp.amount || 0),
          0
        ) || 0;

        // Group expenses by category
        const expensesByCategory: { [key: string]: number } = {};
        expenses?.forEach((expense) => {
          const category = expense.category || "other";
          expensesByCategory[category] = (expensesByCategory[category] || 0) + expense.amount;
        });

        const categoryExpenses: ExpenseCategory[] = Object.entries(expensesByCategory).map(
          ([category, amount]) => ({
            category: category.charAt(0).toUpperCase() + category.slice(1),
            amount,
            percentage: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0,
          })
        );

        categoryExpenses.sort((a, b) => b.amount - a.amount);

        // Fetch recent payments for transactions
        const { data: payments, error: payError } = await supabase
          .from("payments")
          .select(`
            *,
            leases!inner(
              unit_id,
              units!inner(
                unit_number,
                properties(name)
              )
            )
          `)
          .order("payment_date", { ascending: false })
          .limit(10);

        if (payError) {
          console.error("Error fetching payments:", payError);
        }

        // Combine payments and expenses for transactions
        const transactions: Transaction[] = [];

        // Add payments as revenue
        payments?.forEach((payment) => {
          const propertyName = payment.leases?.units?.properties?.name || "Unknown Property";
          const unitNumber = payment.leases?.units?.unit_number || "";
          transactions.push({
            date: new Date(payment.payment_date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            description: `Rent Payment - ${unitNumber ? `Unit ${unitNumber}, ` : ""}${propertyName}`,
            type: "revenue",
            amount: payment.amount,
          });
        });

        // Add expenses
        expenses?.slice(0, 10).forEach((expense) => {
          const propertyName = expense.properties?.name || "General";
          transactions.push({
            date: new Date(expense.expense_date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            description: `${expense.description || expense.category} - ${propertyName}`,
            type: "expense",
            amount: expense.amount,
          });
        });

        // Sort transactions by date (most recent first)
        transactions.sort((a, b) => {
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        });

        // Calculate collection rate
        const totalUnits = properties?.reduce(
          (sum, prop) => sum + (prop.units?.length || 0),
          0
        ) || 0;
        const occupiedUnits = properties?.reduce(
          (sum, prop) =>
            sum +
            (prop.units?.filter((u: any) => u.status === "occupied").length || 0),
          0
        ) || 0;
        const collectionRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

        setPropertyRevenue(revenueByProperty);
        setExpensesByCategory(categoryExpenses);
        setRecentTransactions(transactions.slice(0, 10));
        setSummary({
          totalRevenue,
          totalExpenses,
          netIncome: totalRevenue - totalExpenses,
          collectionRate,
          revenueChange: 0, // Would need historical data for comparison
          expensesChange: 0,
        });
      } catch (error) {
        console.error("Error fetching financial data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFinancialData();
  }, [startDate, endDate]);

  return {
    loading,
    propertyRevenue,
    expensesByCategory,
    recentTransactions,
    summary,
  };
};
