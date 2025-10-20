import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, TrendingUp, TrendingDown, DollarSign, Home, Building2, Users, BarChart3, MessageSquare, CalendarIcon, Receipt, Wrench } from "lucide-react";
import { Link } from "react-router-dom";
import { exportFinancialReportToPDF, exportFinancialReportToExcel, exportDetailedFinancialReportToPDF, exportDetailedFinancialReportToExcel } from "@/lib/reportExport";
import { useToast } from "@/hooks/use-toast";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";
import { useFinancialReportData, useDetailedFinancialReportData, generateReportPeriods, ReportPeriod } from "@/hooks/useFinancialReportData";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useState, useMemo } from "react";
import { ReportTypeDialog } from "@/components/modals/ReportTypeDialog";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/AdminSidebar";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import logo from "@/assets/logo.png";

const FinancialReports = () => {
  const { toast } = useToast();
  const reportPeriods = useMemo(() => generateReportPeriods(), []);
  const [periodType, setPeriodType] = useState<string>("preset");
  const [selectedPeriod, setSelectedPeriod] = useState<ReportPeriod>(reportPeriods[0]);
  const [customStartDate, setCustomStartDate] = useState<Date>();
  const [customEndDate, setCustomEndDate] = useState<Date>();
  const [reportTypeDialogOpen, setReportTypeDialogOpen] = useState(false);
  const [pendingExportFormat, setPendingExportFormat] = useState<'pdf' | 'excel' | null>(null);
  const [isGeneratingDetailed, setIsGeneratingDetailed] = useState(false);

  // Create custom period when dates are selected
  const customPeriod: ReportPeriod | null = useMemo(() => {
    if (periodType === "custom" && customStartDate && customEndDate) {
      return {
        label: `${format(customStartDate, "MMM dd, yyyy")} - ${format(customEndDate, "MMM dd, yyyy")}`,
        value: "custom",
        startDate: customStartDate,
        endDate: customEndDate,
      };
    }
    return null;
  }, [periodType, customStartDate, customEndDate]);

  const activePeriod = periodType === "custom" ? customPeriod : selectedPeriod;

  const { 
    loading, 
    totalRevenue,
    totalExpenses,
    netIncome,
    collectionRate,
    propertyRevenue, 
    expensesByCategory, 
    recentTransactions 
  } = useFinancialReportData(activePeriod);

  const formatCurrency = (amount: number) => {
    return `UGX ${amount.toLocaleString()}`;
  };

  const handleExportPDF = () => {
    if (!activePeriod) return;
    setPendingExportFormat('pdf');
    setReportTypeDialogOpen(true);
  };

  const handleExportExcel = () => {
    if (!activePeriod) return;
    setPendingExportFormat('excel');
    setReportTypeDialogOpen(true);
  };

  const handleReportTypeSelected = async (type: 'summary' | 'detailed') => {
    if (!activePeriod || !pendingExportFormat) return;

    try {
      if (type === 'summary') {
        // Generate summarised report
        if (pendingExportFormat === 'pdf') {
          exportFinancialReportToPDF({
            period: activePeriod.label,
            totalRevenue,
            totalExpenses,
            netIncome,
            collectionRate,
            propertyRevenue,
            expensesByCategory,
            recentTransactions,
          });
          toast({
            title: "Export Started",
            description: "Summarised financial report PDF is being downloaded.",
          });
        } else {
          exportFinancialReportToExcel({
            period: activePeriod.label,
            totalRevenue,
            totalExpenses,
            netIncome,
            collectionRate,
            propertyRevenue,
            expensesByCategory,
            recentTransactions,
          });
          toast({
            title: "Export Started",
            description: "Summarised financial report Excel file is being downloaded.",
          });
        }
      } else {
        // Generate detailed report
        setIsGeneratingDetailed(true);
        toast({
          title: "Generating Report",
          description: "Fetching detailed financial data...",
        });

        // Fetch detailed data directly
        const fetchDetailedData = async () => {
          const { supabase } = await import("@/integrations/supabase/client");
          const { format } = await import("date-fns");
          
          // Fetch detailed payments
          const { data: payments } = await supabase
            .from('payments')
            .select(`
              amount, payment_date, payment_method, transaction_reference, status,
              payment_for_month, due_date, billing_period_start, billing_period_end, tenant_id,
              leases (units (unit_number, unit_type, property_id, properties (name, location)))
            `)
            .eq('status', 'paid')
            .gte('payment_date', activePeriod.startDate.toISOString())
            .lte('payment_date', activePeriod.endDate.toISOString())
            .order('payment_date', { ascending: false });

          // Fetch tenant profiles
          const tenantIds = [...new Set((payments || []).map((p: any) => p.tenant_id))];
          const { data: tenants } = await supabase
            .from('profiles')
            .select('id, full_name, phone')
            .in('id', tenantIds);

          const tenantMap = new Map(tenants?.map((t: any) => [t.id, t]) || []);

          // Fetch detailed expenses
          const { data: expenses } = await supabase
            .from('expenses')
            .select(`
              amount, category, description, expense_date, end_date, receipt_url, created_by, created_at,
              properties (name, location)
            `)
            .gte('expense_date', format(activePeriod.startDate, 'yyyy-MM-dd'))
            .lte('expense_date', format(activePeriod.endDate, 'yyyy-MM-dd'))
            .order('expense_date', { ascending: false });

          // Fetch creator profiles
          const creatorIds = [...new Set((expenses || []).map((e: any) => e.created_by))];
          const { data: creators } = await supabase
            .from('profiles')
            .select('id, full_name')
            .in('id', creatorIds);

          const creatorMap = new Map(creators?.map((c: any) => [c.id, c.full_name]) || []);

          // Process detailed payments
          const detailedPayments = (payments || []).map((p: any) => {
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
          const detailedExpenses = (expenses || []).map((e: any) => ({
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

          return {
            period: activePeriod.label,
            totalRevenue,
            totalExpenses,
            netIncome,
            collectionRate,
            propertyRevenue,
            expensesByCategory,
            recentTransactions,
            detailedPayments,
            detailedExpenses,
          };
        };

        const fullDetailedData = await fetchDetailedData();

        console.log('Detailed data for export:', {
          paymentsCount: fullDetailedData.detailedPayments.length,
          expensesCount: fullDetailedData.detailedExpenses.length,
          format: pendingExportFormat
        });

        if (pendingExportFormat === 'pdf') {
          exportDetailedFinancialReportToPDF(fullDetailedData);
          toast({
            title: "Export Complete",
            description: `Detailed report with ${fullDetailedData.detailedPayments.length} payments and ${fullDetailedData.detailedExpenses.length} expenses downloaded.`,
          });
        } else {
          exportDetailedFinancialReportToExcel(fullDetailedData);
          toast({
            title: "Export Complete",
            description: `Detailed report with ${fullDetailedData.detailedPayments.length} payments and ${fullDetailedData.detailedExpenses.length} expenses downloaded.`,
          });
        }
      }
    } catch (error) {
      console.error('Error generating report:', error);
      toast({
        title: "Export Failed",
        description: "There was an error generating the report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingDetailed(false);
      setPendingExportFormat(null);
    }
  };

  const handleGenerateReport = () => {
    if (!activePeriod) {
      toast({
        title: "Invalid Date Range",
        description: "Please select both start and end dates.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Report Generated",
      description: `Financial report for ${activePeriod.label} has been generated.`,
    });
  };

  const navItems: NavItem[] = [
    { icon: <Home className="h-6 w-6" />, label: "Home", path: "/admin-dashboard" },
    { icon: <BarChart3 className="h-6 w-6" />, label: "Reports", path: "/financial-reports" },
    { icon: <Building2 className="h-6 w-6" />, label: "Properties", path: "/property-overview" },
    { icon: <Users className="h-6 w-6" />, label: "Users", path: "/user-management" },
    { icon: <Users className="h-6 w-6" />, label: "Tenants", path: "/tenants" },
    { icon: <Receipt className="h-6 w-6" />, label: "Expenses", path: "/manager-expenses" },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <div className="hidden md:block">
          <AdminSidebar />
        </div>

        <div className="flex-1 flex flex-col pb-20 md:pb-0">
          <ReportTypeDialog
            open={reportTypeDialogOpen}
            onClose={() => {
              setReportTypeDialogOpen(false);
              setPendingExportFormat(null);
            }}
            onSelect={handleReportTypeSelected}
            format={pendingExportFormat || 'pdf'}
          />

          <header className="glass-header sticky top-0 z-50">
            <div className="container mx-auto px-4 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SidebarTrigger className="md:hidden" />
                  <img src={logo} alt="Hanspace Logo" className="h-10 w-10 rounded-2xl" />
                  <div className="flex flex-col">
                    <span className="text-lg font-bold tracking-tight text-primary-foreground">Hanspace</span>
                    <span className="text-xs text-primary-foreground/70 hidden sm:inline font-medium">Financial Reports</span>
                  </div>
                </div>
                <ProfileDropdown />
              </div>
            </div>
          </header>

          <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">Financial Reports</h1>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="text-xs md:text-sm border-accent/30 hover:bg-accent/10 hover:border-accent font-semibold" onClick={handleExportPDF}>
              <Download className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Export </span>PDF
            </Button>
            <Button variant="outline" size="sm" className="text-xs md:text-sm border-accent/30 hover:bg-accent/10 hover:border-accent font-semibold" onClick={handleExportExcel}>
              <Download className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Export </span>Excel
            </Button>
          </div>
        </div>

        {/* Period Selector */}
        <Card className="border-accent/10 shadow-lg hover:shadow-xl transition-all duration-300 mb-6 md:mb-8">
          <CardContent className="p-4 md:p-6">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 md:gap-4">
                <span className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Report Period:</span>
                <select 
                  className="w-full sm:flex-1 h-10 rounded-lg border border-input bg-background px-3 text-sm font-medium focus:ring-2 focus:ring-accent transition-all"
                  value={periodType}
                  onChange={(e) => {
                    setPeriodType(e.target.value);
                    if (e.target.value !== "custom") {
                      setSelectedPeriod(reportPeriods[0]);
                    }
                  }}
                >
                  <option value="preset">Preset Periods</option>
                  <option value="custom">Custom Date Range</option>
                </select>
              </div>

              {periodType === "preset" ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 md:gap-4">
                  <select 
                    className="w-full sm:flex-1 h-10 rounded-lg border border-input bg-background px-3 text-sm font-medium focus:ring-2 focus:ring-accent transition-all"
                    value={selectedPeriod.value}
                    onChange={(e) => {
                      const period = reportPeriods.find(p => p.value === e.target.value);
                      if (period) setSelectedPeriod(period);
                    }}
                  >
                    {reportPeriods.map(period => (
                      <option key={period.value} value={period.value}>
                        {period.label}
                      </option>
                    ))}
                  </select>
                  <Button size="sm" className="w-full sm:w-auto font-semibold" onClick={handleGenerateReport}>Generate Report</Button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 md:gap-4">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full sm:flex-1 justify-start text-left font-medium h-10",
                          !customStartDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {customStartDate ? format(customStartDate, "MMM dd, yyyy") : "Start Date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={customStartDate}
                        onSelect={setCustomStartDate}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>

                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full sm:flex-1 justify-start text-left font-medium h-10",
                          !customEndDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {customEndDate ? format(customEndDate, "MMM dd, yyyy") : "End Date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={customEndDate}
                        onSelect={setCustomEndDate}
                        initialFocus
                        className="pointer-events-auto"
                        disabled={(date) => customStartDate ? date < customStartDate : false}
                      />
                    </PopoverContent>
                  </Popover>

                  <Button 
                    size="sm" 
                    className="w-full sm:w-auto font-semibold" 
                    onClick={handleGenerateReport}
                    disabled={!customStartDate || !customEndDate}
                  >
                    Generate Report
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Financial Summary - Enhanced with Gradients */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
          <Card className="stat-card overflow-hidden border-0 relative" style={{ background: 'var(--gradient-lime)' }}>
            <CardContent className="p-6 relative z-10">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
              <div className="flex items-center justify-between mb-3 relative z-10">
                <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
              </div>
              {loading ? (
                <Skeleton className="h-10 w-32 mb-2" />
              ) : (
                <>
                  <p className="text-xs text-primary/70 mb-2 uppercase font-bold tracking-wider">Total Revenue</p>
                  <p className="text-4xl font-bold mb-1 text-primary">
                    {formatCurrency(totalRevenue)}
                  </p>
                  <p className="text-xs text-primary/70 font-semibold">{activePeriod?.label}</p>
                </>
              )}
            </CardContent>
          </Card>
          
          <Card className="stat-card overflow-hidden border-0 relative" style={{ background: 'linear-gradient(135deg, hsl(0 84% 60% / 0.9) 0%, hsl(0 70% 50% / 0.95) 100%)' }}>
            <CardContent className="p-6 relative z-10 text-white">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
              <div className="flex items-center justify-between mb-3 relative z-10">
                <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center">
                  <TrendingDown className="h-6 w-6" />
                </div>
              </div>
              {loading ? (
                <Skeleton className="h-10 w-32 mb-2" />
              ) : (
                <>
                  <p className="text-xs text-white/70 mb-2 uppercase font-bold tracking-wider">Total Expenses</p>
                  <p className="text-4xl font-bold mb-1">
                    {formatCurrency(totalExpenses)}
                  </p>
                  <p className="text-xs text-white/70 font-semibold">{activePeriod?.label}</p>
                </>
              )}
            </CardContent>
          </Card>
          
          <Card className="stat-card overflow-hidden border-0" style={{ background: 'var(--gradient-card)' }}>
            <CardContent className="p-6 relative">
              <div className="flex items-center justify-between mb-3">
                <div className="h-12 w-12 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, hsl(165 45% 14% / 0.15), hsl(165 50% 18% / 0.25))' }}>
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
              </div>
              {loading ? (
                <Skeleton className="h-10 w-32 mb-2" />
              ) : (
                <>
                  <p className="text-xs text-muted-foreground mb-2 uppercase font-bold tracking-wider">Net Income</p>
                  <p className="text-4xl font-bold mb-1 gradient-text">
                    {formatCurrency(netIncome)}
                  </p>
                  <div className="flex items-center gap-1 text-xs font-semibold text-accent">
                    <TrendingUp className="h-3 w-3" />
                    <span>Revenue - Expenses</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
          
          <Card className="stat-card overflow-hidden border-0" style={{ background: 'var(--gradient-card)' }}>
            <CardContent className="p-6 relative">
              <div className="flex items-center justify-between mb-3">
                <div className="h-12 w-12 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, hsl(220 70% 50% / 0.15), hsl(220 70% 60% / 0.25))' }}>
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              {loading ? (
                <Skeleton className="h-10 w-16 mb-2" />
              ) : (
                <>
                  <p className="text-xs text-muted-foreground mb-2 uppercase font-bold tracking-wider">Collection Rate</p>
                  <div className="flex items-baseline gap-1 mb-1">
                    <p className="text-4xl font-bold text-blue-600">{collectionRate}</p>
                    <span className="text-xl font-bold text-blue-600">%</span>
                  </div>
                  <p className="text-xs text-muted-foreground font-semibold">Payment collection</p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Revenue Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
          <Card className="border-accent/10 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="flex items-center gap-2">
                <div className="circle-icon !w-10 !h-10 bg-accent/15">
                  <Building2 className="h-5 w-5" />
                </div>
                Revenue by Property
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : propertyRevenue.length > 0 ? (
                <div className="space-y-4">
                  {propertyRevenue.map((item, index) => (
                    <RevenueItem 
                      key={index} 
                      property={item.property} 
                      amount={formatCurrency(item.amount)} 
                      percentage={item.percentage} 
                    />
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">No revenue data available</p>
              )}
            </CardContent>
          </Card>

          <Card className="border-accent/10 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="flex items-center gap-2">
                <div className="circle-icon !w-10 !h-10 bg-destructive/15 !text-destructive">
                  <TrendingDown className="h-5 w-5" />
                </div>
                Expense Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : expensesByCategory.length > 0 ? (
                <div className="space-y-4">
                  {expensesByCategory.map((item, index) => (
                    <ExpenseItem 
                      key={index} 
                      category={item.category} 
                      amount={formatCurrency(item.amount)} 
                      percentage={item.percentage} 
                    />
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">No expense data available</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Detailed Transactions */}
        <Card className="border-accent/10 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2">
              <div className="circle-icon !w-10 !h-10 bg-accent/15">
                <DollarSign className="h-5 w-5" />
              </div>
              Recent Transactions
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : recentTransactions.length > 0 ? (
              <div className="space-y-3">
                {recentTransactions.map((transaction, index) => (
                  <TransactionItem
                    key={index}
                    date={transaction.date}
                    description={transaction.description}
                    type={transaction.type}
                    amount={formatCurrency(transaction.amount)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">No transactions available</p>
            )}
          </CardContent>
        </Card>
          </div>
          
          <BottomNav items={navItems} />
        </div>
      </div>
    </SidebarProvider>
  );
};

const RevenueItem = ({ property, amount, percentage }: {
  property: string;
  amount: string;
  percentage: number;
}) => {
  return (
    <div className="group p-4 rounded-2xl hover:bg-muted/50 transition-all duration-200 border border-transparent hover:border-accent/20">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3 flex-1">
          <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--gradient-lime)' }}>
            <Building2 className="h-5 w-5 text-primary" />
          </div>
          <span className="font-bold text-base group-hover:text-accent transition-colors">{property}</span>
        </div>
        <span className="font-extrabold text-lg gradient-text">{amount}</span>
      </div>
      <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
        <div 
          className="h-3 rounded-full transition-all duration-500 lime-glow" 
          style={{ 
            width: `${percentage}%`,
            background: 'var(--gradient-lime)'
          }}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-2 font-semibold">{percentage}% of total</p>
    </div>
  );
};

const ExpenseItem = ({ category, amount, percentage }: {
  category: string;
  amount: string;
  percentage: number;
}) => {
  const categoryIcons: Record<string, any> = {
    maintenance: Wrench,
    utilities: Receipt,
    default: Receipt
  };
  const CategoryIcon = categoryIcons[category.toLowerCase()] || categoryIcons.default;
  
  return (
    <div className="group p-4 rounded-2xl hover:bg-muted/50 transition-all duration-200 border border-transparent hover:border-destructive/20">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3 flex-1">
          <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, hsl(0 84% 60% / 0.15), hsl(0 70% 50% / 0.25))' }}>
            <CategoryIcon className="h-5 w-5 text-destructive" />
          </div>
          <span className="font-bold text-base group-hover:text-destructive transition-colors capitalize">{category}</span>
        </div>
        <span className="font-extrabold text-lg text-destructive">{amount}</span>
      </div>
      <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
        <div 
          className="h-3 rounded-full transition-all duration-500" 
          style={{ 
            width: `${percentage}%`,
            background: 'linear-gradient(135deg, hsl(0 84% 60%) 0%, hsl(0 70% 50%) 100%)',
            boxShadow: '0 0 10px rgba(239,68,68,0.4)'
          }}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-2 font-semibold">{percentage}% of total</p>
    </div>
  );
};

const TransactionItem = ({ date, description, type, amount }: {
  date: string;
  description: string;
  type: "revenue" | "expense";
  amount: string;
}) => {
  return (
    <div className="flex items-center gap-4 p-4 border-0 rounded-2xl hover:bg-muted/50 hover:shadow-md transition-all duration-200 group touch-feedback" style={{ background: 'var(--gradient-card)' }}>
      <div className={`h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${type === "revenue" ? "lime-glow" : ""}`} style={{ 
        background: type === "revenue" 
          ? 'var(--gradient-lime)' 
          : 'linear-gradient(135deg, hsl(0 84% 60% / 0.15), hsl(0 70% 50% / 0.25))'
      }}>
        {type === "revenue" ? (
          <TrendingUp className={`h-6 w-6 ${type === "revenue" ? "text-primary" : "text-destructive"}`} />
        ) : (
          <TrendingDown className="h-6 w-6 text-destructive" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm md:text-base group-hover:text-accent transition-colors">{description}</p>
        <p className="text-xs text-muted-foreground font-semibold mt-1">{date}</p>
      </div>
      <div className={`text-lg md:text-xl font-bold flex-shrink-0 ${type === "revenue" ? "gradient-text" : "text-destructive"}`}>
        {type === "revenue" ? "+" : "-"}{amount}
      </div>
    </div>
  );
};

export default FinancialReports;
