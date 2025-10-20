import { DetailedPayment, DetailedExpense } from './reportExport';

export interface ChartDataItem {
  name: string;
  value: number;
  percentage?: number;
}

export interface ComparisonDataItem {
  name: string;
  revenue: number;
  expenses: number;
  netIncome: number;
}

// Aggregate revenue by property
export const aggregateRevenueByProperty = (payments: DetailedPayment[]): ChartDataItem[] => {
  const propertyMap = new Map<string, number>();
  
  payments.forEach(payment => {
    const current = propertyMap.get(payment.propertyName) || 0;
    propertyMap.set(payment.propertyName, current + payment.amount);
  });

  const total = Array.from(propertyMap.values()).reduce((sum, val) => sum + val, 0);
  
  return Array.from(propertyMap.entries())
    .map(([name, value]) => ({
      name,
      value,
      percentage: total > 0 ? Math.round((value / total) * 100) : 0
    }))
    .sort((a, b) => b.value - a.value);
};

// Aggregate expenses by category
export const aggregateExpensesByCategory = (expenses: DetailedExpense[]): ChartDataItem[] => {
  const categoryMap = new Map<string, number>();
  
  expenses.forEach(expense => {
    const current = categoryMap.get(expense.category) || 0;
    categoryMap.set(expense.category, current + expense.amount);
  });

  const total = Array.from(categoryMap.values()).reduce((sum, val) => sum + val, 0);
  
  return Array.from(categoryMap.entries())
    .map(([name, value]) => ({
      name,
      value,
      percentage: total > 0 ? Math.round((value / total) * 100) : 0
    }))
    .sort((a, b) => b.value - a.value);
};

// Aggregate expenses by property
export const aggregateExpensesByProperty = (expenses: DetailedExpense[]): ChartDataItem[] => {
  const propertyMap = new Map<string, number>();
  
  expenses.forEach(expense => {
    const current = propertyMap.get(expense.propertyName) || 0;
    propertyMap.set(expense.propertyName, current + expense.amount);
  });

  const total = Array.from(propertyMap.values()).reduce((sum, val) => sum + val, 0);
  
  return Array.from(propertyMap.entries())
    .map(([name, value]) => ({
      name,
      value,
      percentage: total > 0 ? Math.round((value / total) * 100) : 0
    }))
    .sort((a, b) => b.value - a.value);
};

// Aggregate payments by method
export const aggregatePaymentsByMethod = (payments: DetailedPayment[]): ChartDataItem[] => {
  const methodMap = new Map<string, number>();
  
  payments.forEach(payment => {
    const current = methodMap.get(payment.paymentMethod) || 0;
    methodMap.set(payment.paymentMethod, current + payment.amount);
  });

  const total = Array.from(methodMap.values()).reduce((sum, val) => sum + val, 0);
  
  return Array.from(methodMap.entries())
    .map(([name, value]) => ({
      name,
      value,
      percentage: total > 0 ? Math.round((value / total) * 100) : 0
    }))
    .sort((a, b) => b.value - a.value);
};

// Aggregate payments by status
export const aggregatePaymentsByStatus = (payments: DetailedPayment[]): ChartDataItem[] => {
  const statusMap = new Map<string, number>();
  
  payments.forEach(payment => {
    const current = statusMap.get(payment.status) || 0;
    statusMap.set(payment.status, current + 1); // Count number of payments
  });

  const total = Array.from(statusMap.values()).reduce((sum, val) => sum + val, 0);
  
  return Array.from(statusMap.entries())
    .map(([name, value]) => ({
      name,
      value,
      percentage: total > 0 ? Math.round((value / total) * 100) : 0
    }))
    .sort((a, b) => b.value - a.value);
};

// Get revenue vs expenses comparison by property
export const getRevenueVsExpensesByProperty = (
  payments: DetailedPayment[],
  expenses: DetailedExpense[]
): ComparisonDataItem[] => {
  const propertyMap = new Map<string, { revenue: number; expenses: number }>();
  
  // Aggregate revenue
  payments.forEach(payment => {
    const current = propertyMap.get(payment.propertyName) || { revenue: 0, expenses: 0 };
    current.revenue += payment.amount;
    propertyMap.set(payment.propertyName, current);
  });
  
  // Aggregate expenses
  expenses.forEach(expense => {
    const current = propertyMap.get(expense.propertyName) || { revenue: 0, expenses: 0 };
    current.expenses += expense.amount;
    propertyMap.set(expense.propertyName, current);
  });
  
  return Array.from(propertyMap.entries())
    .map(([name, data]) => ({
      name,
      revenue: data.revenue,
      expenses: data.expenses,
      netIncome: data.revenue - data.expenses
    }))
    .sort((a, b) => b.netIncome - a.netIncome);
};

// Get top N items from chart data
export const getTopN = (data: ChartDataItem[], n: number): ChartDataItem[] => {
  return data.slice(0, n);
};

// Calculate total from chart data
export const calculateTotal = (data: ChartDataItem[]): number => {
  return data.reduce((sum, item) => sum + item.value, 0);
};
