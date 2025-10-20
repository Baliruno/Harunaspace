import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Building2, 
  MapPin, 
  DollarSign, 
  Users, 
  Home, 
  Wrench,
  TrendingUp,
  TrendingDown,
  Download,
  FileText,
  BarChart3,
  PieChart
} from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import {
  BarChart,
  Bar,
  PieChart as RechartsPie,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface PropertyDetailsModalProps {
  open: boolean;
  onClose: () => void;
  propertyId: string;
  propertyName: string;
}

interface PropertyFinancials {
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  paymentsCount: number;
  expensesCount: number;
}

interface Unit {
  id: string;
  unit_number: string;
  unit_type: string;
  monthly_rent: number;
  status: string;
  current_tenant_id: string | null;
  tenant_name?: string;
}

interface MaintenanceRequest {
  id: string;
  title: string;
  status: string;
  priority: string;
  submitted_at: string;
  unit_number: string;
}

interface DetailedExpense {
  id: string;
  category: string;
  description: string;
  amount: number;
  expense_date: string;
  created_by_name: string;
}

export function PropertyDetailsModal({ open, onClose, propertyId, propertyName }: PropertyDetailsModalProps) {
  const [loading, setLoading] = useState(true);
  const [financials, setFinancials] = useState<PropertyFinancials>({
    totalRevenue: 0,
    totalExpenses: 0,
    netIncome: 0,
    paymentsCount: 0,
    expensesCount: 0,
  });
  const [units, setUnits] = useState<Unit[]>([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>([]);
  const [expenses, setExpenses] = useState<DetailedExpense[]>([]);

  useEffect(() => {
    if (open && propertyId) {
      fetchPropertyDetails();
    }
  }, [open, propertyId]);

  const fetchPropertyDetails = async () => {
    setLoading(true);
    try {
      // Fetch financials - last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // Get payments for this property
      const { data: payments } = await supabase
        .from('payments')
        .select(`
          amount,
          leases!inner(
            units!inner(
              property_id
            )
          )
        `)
        .eq('leases.units.property_id', propertyId)
        .eq('status', 'paid')
        .gte('payment_date', thirtyDaysAgo.toISOString());

      // Get expenses for this property
      const { data: expenses } = await supabase
        .from('expenses')
        .select('amount, category, description, expense_date, created_by')
        .eq('property_id', propertyId)
        .gte('expense_date', format(thirtyDaysAgo, 'yyyy-MM-dd'))
        .order('expense_date', { ascending: false });

      // Get creator names for expenses
      const creatorIds = [...new Set((expenses || []).map(e => e.created_by))];
      let creatorMap = new Map();
      
      if (creatorIds.length > 0) {
        const { data: creators } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', creatorIds);
        
        creatorMap = new Map(creators?.map(c => [c.id, c.full_name]) || []);
      }

      const detailedExpenses = expenses?.map(e => ({
        id: e.created_by + e.expense_date,
        category: e.category,
        description: e.description,
        amount: Number(e.amount),
        expense_date: e.expense_date,
        created_by_name: creatorMap.get(e.created_by) || 'Unknown',
      })) || [];

      setExpenses(detailedExpenses);

      const totalRevenue = payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
      const totalExpenses = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;

      setFinancials({
        totalRevenue,
        totalExpenses,
        netIncome: totalRevenue - totalExpenses,
        paymentsCount: payments?.length || 0,
        expensesCount: expenses?.length || 0,
      });

      // Fetch units with tenant names
      const { data: unitsData } = await supabase
        .from('units')
        .select('id, unit_number, unit_type, monthly_rent, status, current_tenant_id')
        .eq('property_id', propertyId)
        .order('unit_number');

      // Fetch tenant profiles for occupied units
      const tenantIds = unitsData?.filter(u => u.current_tenant_id).map(u => u.current_tenant_id) || [];
      let tenantMap = new Map();
      
      if (tenantIds.length > 0) {
        const { data: tenants } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', tenantIds);
        
        tenantMap = new Map(tenants?.map(t => [t.id, t.full_name]) || []);
      }

      const unitsWithTenants = unitsData?.map(unit => ({
        ...unit,
        tenant_name: unit.current_tenant_id ? tenantMap.get(unit.current_tenant_id) || 'Unknown' : 'Vacant',
      })) || [];

      setUnits(unitsWithTenants as any);

      // Fetch maintenance requests
      const { data: maintenanceData } = await supabase
        .from('maintenance_requests')
        .select(`
          id,
          title,
          status,
          priority,
          submitted_at,
          units!inner(
            unit_number,
            property_id
          )
        `)
        .eq('units.property_id', propertyId)
        .order('submitted_at', { ascending: false })
        .limit(10);

      const requestsWithUnits = maintenanceData?.map(req => ({
        id: req.id,
        title: req.title,
        status: req.status,
        priority: req.priority,
        submitted_at: req.submitted_at,
        unit_number: req.units?.unit_number || 'N/A',
      })) || [];

      setMaintenanceRequests(requestsWithUnits as any);

    } catch (error) {
      console.error('Error fetching property details:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => `UGX ${amount.toLocaleString()}`;

  const statusColors = {
    occupied: 'bg-green-100 text-green-800',
    vacant: 'bg-orange-100 text-orange-800',
    maintenance: 'bg-blue-100 text-blue-800',
  };

  const priorityColors = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
  };

  const requestStatusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    in_progress: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-gray-100 text-gray-800',
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] p-0 flex flex-col w-[95vw] sm:w-full">
        <DialogHeader className="px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4 border-b shrink-0">
          <DialogTitle className="flex items-center gap-2 text-base sm:text-xl">
            <Building2 className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="truncate">{propertyName} - Report</span>
          </DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto flex-1">
          <div className="p-4 sm:p-6">
            {loading ? (
              <div className="text-center py-12 text-muted-foreground text-sm">
                Loading property details...
              </div>
            ) : (
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-5 mb-4 sm:mb-6 h-auto">
                  <TabsTrigger value="overview" className="text-xs sm:text-sm py-2">Overview</TabsTrigger>
                  <TabsTrigger value="financials" className="text-xs sm:text-sm py-2">Finance</TabsTrigger>
                  <TabsTrigger value="units" className="text-xs sm:text-sm py-2">Units</TabsTrigger>
                  <TabsTrigger value="expenses" className="text-xs sm:text-sm py-2">Expenses</TabsTrigger>
                  <TabsTrigger value="graphs" className="text-xs sm:text-sm py-2">Graphs</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-4 sm:space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <Card>
                      <CardContent className="p-4 sm:p-6">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="p-2 sm:p-3 bg-primary/10 rounded-lg">
                            <DollarSign className="h-4 w-4 sm:h-6 sm:w-6 text-primary" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-muted-foreground truncate">Net Income (30d)</p>
                            <p className="text-lg sm:text-2xl font-bold flex items-center gap-1">
                              <span className="truncate">{formatCurrency(financials.netIncome)}</span>
                              {financials.netIncome >= 0 ? (
                                <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-600 flex-shrink-0" />
                              ) : (
                                <TrendingDown className="h-3 w-3 sm:h-4 sm:w-4 text-red-600 flex-shrink-0" />
                              )}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4 sm:p-6">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="p-2 sm:p-3 bg-green-100 rounded-lg">
                            <TrendingUp className="h-4 w-4 sm:h-6 sm:w-6 text-green-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-muted-foreground truncate">Revenue (30d)</p>
                            <p className="text-lg sm:text-2xl font-bold text-green-600 truncate">
                              {formatCurrency(financials.totalRevenue)}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4 sm:p-6">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="p-2 sm:p-3 bg-orange-100 rounded-lg">
                            <TrendingDown className="h-4 w-4 sm:h-6 sm:w-6 text-orange-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-muted-foreground truncate">Expenses (30d)</p>
                            <p className="text-lg sm:text-2xl font-bold text-orange-600 truncate">
                              {formatCurrency(financials.totalExpenses)}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4 sm:p-6">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="p-2 sm:p-3 bg-blue-100 rounded-lg">
                            <Home className="h-4 w-4 sm:h-6 sm:w-6 text-blue-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-muted-foreground truncate">Total Units</p>
                            <p className="text-lg sm:text-2xl font-bold">
                              {units.length}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base sm:text-lg">Quick Stats</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-3 sm:gap-4">
                        <div className="space-y-1 sm:space-y-2">
                          <p className="text-xs sm:text-sm text-muted-foreground">Occupied Units</p>
                          <p className="text-2xl sm:text-3xl font-bold text-green-600">
                            {units.filter(u => u.status === 'occupied').length}
                          </p>
                        </div>
                        <div className="space-y-1 sm:space-y-2">
                          <p className="text-xs sm:text-sm text-muted-foreground">Vacant Units</p>
                          <p className="text-2xl sm:text-3xl font-bold text-orange-600">
                            {units.filter(u => u.status === 'vacant').length}
                          </p>
                        </div>
                        <div className="space-y-1 sm:space-y-2">
                          <p className="text-xs sm:text-sm text-muted-foreground">Payments (30d)</p>
                          <p className="text-2xl sm:text-3xl font-bold">{financials.paymentsCount}</p>
                        </div>
                        <div className="space-y-1 sm:space-y-2">
                          <p className="text-xs sm:text-sm text-muted-foreground">Active Expenses</p>
                          <p className="text-2xl sm:text-3xl font-bold text-blue-600">
                            {expenses.length}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Financials Tab */}
                <TabsContent value="financials" className="space-y-4 sm:space-y-6">
                  <Card>
                    <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                      <div>
                        <CardTitle className="text-base sm:text-lg">Financial Summary</CardTitle>
                        <CardDescription className="text-xs sm:text-sm">Last 30 days performance</CardDescription>
                      </div>
                      <Button variant="outline" size="sm" className="text-xs">
                        <Download className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                        Export
                      </Button>
                    </CardHeader>
                    <CardContent className="space-y-4 sm:space-y-6">
                      <div className="space-y-3 sm:space-y-4">
                        <div className="flex items-center justify-between p-3 sm:p-4 border rounded-lg">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Total Revenue</p>
                            <p className="text-xl sm:text-2xl font-bold text-green-600 truncate">
                              {formatCurrency(financials.totalRevenue)}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {financials.paymentsCount} payments
                            </p>
                          </div>
                          <TrendingUp className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 flex-shrink-0" />
                        </div>

                        <div className="flex items-center justify-between p-3 sm:p-4 border rounded-lg">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Total Expenses</p>
                            <p className="text-xl sm:text-2xl font-bold text-orange-600 truncate">
                              {formatCurrency(financials.totalExpenses)}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {financials.expensesCount} expenses
                            </p>
                          </div>
                          <TrendingDown className="h-6 w-6 sm:h-8 sm:w-8 text-orange-600 flex-shrink-0" />
                        </div>

                        <div className="flex items-center justify-between p-3 sm:p-4 border-2 rounded-lg bg-primary/5">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Net Income</p>
                            <p className={`text-2xl sm:text-3xl font-bold truncate ${financials.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {formatCurrency(financials.netIncome)}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {financials.netIncome >= 0 ? 'Profitable' : 'Operating at loss'}
                            </p>
                          </div>
                          <DollarSign className={`h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0 ${financials.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                        </div>
                      </div>

                      <div className="pt-3 sm:pt-4 border-t">
                        <p className="text-xs sm:text-sm font-medium mb-2">Profit Margin</p>
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="flex-1 bg-muted rounded-full h-3 sm:h-4 overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-green-500 to-green-600"
                              style={{ 
                                width: `${financials.totalRevenue > 0 ? Math.max(0, Math.min(100, (financials.netIncome / financials.totalRevenue) * 100)) : 0}%` 
                              }}
                            />
                          </div>
                          <span className="text-xs sm:text-sm font-bold flex-shrink-0">
                            {financials.totalRevenue > 0 ? Math.round((financials.netIncome / financials.totalRevenue) * 100) : 0}%
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Units Tab */}
                <TabsContent value="units" className="space-y-3 sm:space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base sm:text-lg">All Units ({units.length})</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">Complete list of units in this property</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {units.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8 text-sm">No units found</p>
                      ) : (
                        <div className="space-y-2 sm:space-y-3">
                          {units.map(unit => (
                            <div key={unit.id} className="flex items-center justify-between p-3 sm:p-4 border rounded-lg hover:bg-muted/50 transition-colors gap-3">
                              <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
                                <div className="p-1.5 sm:p-2 bg-primary/10 rounded-lg flex-shrink-0">
                                  <Home className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                                    <p className="font-semibold text-sm sm:text-base">Unit {unit.unit_number}</p>
                                    <Badge className={`${statusColors[unit.status as keyof typeof statusColors]} text-xs`}>
                                      {unit.status}
                                    </Badge>
                                  </div>
                                  <p className="text-xs sm:text-sm text-muted-foreground truncate">{unit.unit_type}</p>
                                  {unit.status === 'occupied' && (
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                                      <Users className="h-3 w-3 flex-shrink-0" />
                                      <span className="truncate">{unit.tenant_name}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className="text-sm sm:text-lg font-bold">{formatCurrency(unit.monthly_rent)}</p>
                                <p className="text-xs text-muted-foreground">per month</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Expenses Tab */}
                <TabsContent value="expenses" className="space-y-3 sm:space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base sm:text-lg">Expense Details (Last 30 Days)</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">Complete breakdown of all expenses</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {expenses.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8 text-sm">No expenses recorded</p>
                      ) : (
                        <div className="space-y-2 sm:space-y-3">
                          {expenses.map(expense => (
                            <div key={expense.id} className="flex items-start justify-between p-3 sm:p-4 border rounded-lg hover:bg-muted/50 transition-colors gap-3">
                              <div className="flex items-start gap-2 sm:gap-4 flex-1 min-w-0">
                                <div className="p-1.5 sm:p-2 bg-orange-100 rounded-lg flex-shrink-0">
                                  <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                                    <Badge variant="outline" className="text-xs">
                                      {expense.category}
                                    </Badge>
                                  </div>
                                  <p className="font-semibold text-sm sm:text-base break-words">{expense.description}</p>
                                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-2">
                                    <span>By: {expense.created_by_name}</span>
                                    <span>•</span>
                                    <span>{format(new Date(expense.expense_date), 'MMM dd, yyyy')}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className="text-sm sm:text-lg font-bold text-orange-600">
                                  {formatCurrency(expense.amount)}
                                </p>
                              </div>
                            </div>
                          ))}
                          
                          {/* Summary */}
                          <div className="mt-4 pt-4 border-t">
                            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                              <p className="font-semibold text-sm sm:text-base">Total Expenses (30 days)</p>
                              <p className="text-lg sm:text-2xl font-bold text-orange-600">
                                {formatCurrency(expenses.reduce((sum, e) => sum + e.amount, 0))}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Graphs Tab */}
                <TabsContent value="graphs" className="space-y-4 sm:space-y-6">
                  {/* Revenue vs Expenses Chart */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <BarChart3 className="h-5 w-5" />
                        Revenue vs Expenses (Last 30 Days)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart
                          data={[
                            { name: 'Revenue', amount: financials.totalRevenue, fill: '#16a34a' },
                            { name: 'Expenses', amount: financials.totalExpenses, fill: '#ea580c' },
                            { name: 'Net Income', amount: Math.max(0, financials.netIncome), fill: '#2563eb' },
                          ]}
                          margin={{ top: 20, right: 10, left: 10, bottom: 20 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis 
                            dataKey="name" 
                            tick={{ fontSize: 12, fill: '#6b7280' }}
                          />
                          <YAxis 
                            tick={{ fontSize: 11, fill: '#6b7280' }}
                            tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                          />
                          <Tooltip 
                            formatter={(value: number) => `UGX ${value.toLocaleString()}`}
                            contentStyle={{ fontSize: 12 }}
                          />
                          <Bar dataKey="amount" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Expense Breakdown by Category */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <PieChart className="h-5 w-5" />
                        Expenses by Category
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {expenses.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8 text-sm">No expense data</p>
                      ) : (
                        <ResponsiveContainer width="100%" height={300}>
                          <RechartsPie>
                            <Pie
                              data={Object.entries(
                                expenses.reduce((acc, e) => {
                                  acc[e.category] = (acc[e.category] || 0) + e.amount;
                                  return acc;
                                }, {} as Record<string, number>)
                              ).map(([category, amount]) => ({ name: category, value: amount }))}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                              outerRadius={100}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {Object.keys(
                                expenses.reduce((acc, e) => {
                                  acc[e.category] = true;
                                  return acc;
                                }, {} as Record<string, boolean>)
                              ).map((_, index) => (
                                <Cell 
                                  key={`cell-${index}`} 
                                  fill={['#2563eb', '#16a34a', '#ea580c', '#dc2626', '#a855f7', '#f59e0b'][index % 6]} 
                                />
                              ))}
                            </Pie>
                            <Tooltip 
                              formatter={(value: number) => `UGX ${value.toLocaleString()}`}
                              contentStyle={{ fontSize: 12 }}
                            />
                            <Legend 
                              wrapperStyle={{ fontSize: 12 }}
                              formatter={(value) => value}
                            />
                          </RechartsPie>
                        </ResponsiveContainer>
                      )}
                    </CardContent>
                  </Card>

                  {/* Unit Status Distribution */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <Home className="h-5 w-5" />
                        Unit Status Distribution
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={250}>
                        <RechartsPie>
                          <Pie
                            data={[
                              { name: 'Occupied', value: units.filter(u => u.status === 'occupied').length },
                              { name: 'Vacant', value: units.filter(u => u.status === 'vacant').length },
                              { name: 'Maintenance', value: units.filter(u => u.status === 'maintenance').length },
                            ].filter(d => d.value > 0)}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, value }) => `${name}: ${value}`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            <Cell fill="#16a34a" />
                            <Cell fill="#ea580c" />
                            <Cell fill="#2563eb" />
                          </Pie>
                          <Tooltip contentStyle={{ fontSize: 12 }} />
                          <Legend wrapperStyle={{ fontSize: 12 }} />
                        </RechartsPie>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Monthly Rent Distribution */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <DollarSign className="h-5 w-5" />
                        Monthly Rent by Unit Type
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {units.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8 text-sm">No unit data</p>
                      ) : (
                        <ResponsiveContainer width="100%" height={250}>
                          <BarChart
                            data={Object.entries(
                              units.reduce((acc, u) => {
                                acc[u.unit_type] = (acc[u.unit_type] || 0) + u.monthly_rent;
                                return acc;
                              }, {} as Record<string, number>)
                            ).map(([type, rent]) => ({ type, rent }))}
                            margin={{ top: 20, right: 10, left: 10, bottom: 40 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis 
                              dataKey="type"
                              angle={-45}
                              textAnchor="end"
                              height={60}
                              tick={{ fontSize: 11, fill: '#6b7280' }}
                            />
                            <YAxis 
                              tick={{ fontSize: 11, fill: '#6b7280' }}
                              tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                            />
                            <Tooltip 
                              formatter={(value: number) => `UGX ${value.toLocaleString()}`}
                              contentStyle={{ fontSize: 12 }}
                            />
                            <Bar dataKey="rent" fill="#2563eb" radius={[8, 8, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
