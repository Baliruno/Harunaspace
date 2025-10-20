import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Building2, Receipt, DollarSign, Home, MessageSquare, Eye, EyeOff, ChevronRight, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";
import { useEffect, useState } from "react";
import { useManagerProperties } from "@/hooks/useManagerProperties";
import { useRecentPayments } from "@/hooks/useRecentPayments";
import { useManagerExpenses } from "@/hooks/useManagerExpenses";
import { ExpenseModal } from "@/components/modals/ExpenseModal";
import { PropertyDetailsModal } from "@/components/modals/PropertyDetailsModal";
import { format } from "date-fns";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import logo from "@/assets/logo.png";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ManagerSidebar } from "@/components/ManagerSidebar";

const ManagerDashboard = () => {
  const { properties, loading } = useManagerProperties();
  const { payments, loading: paymentsLoading } = useRecentPayments(4);
  const { data: expenses = [], refetch: refetchExpenses } = useManagerExpenses();
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedPropertyForDetails, setSelectedPropertyForDetails] = useState<{ id: string; name: string } | null>(null);
  const [showBalance, setShowBalance] = useState(true);
  
  const recentExpenses = expenses.slice(0, 4);

  useEffect(() => {
    sessionStorage.setItem("userRole", "manager");
  }, []);

  const totalTenants = properties.reduce((sum, p) => sum + (p.occupied_units || 0), 0);
  const totalUnits = properties.reduce((sum, p) => sum + p.total_units, 0);
  const occupancyRate = totalUnits > 0 ? Math.round((totalTenants / totalUnits) * 100) : 0;
  const totalRevenue = properties.reduce((sum, p) => sum + (p.monthly_revenue || 0), 0);
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const pendingExpenses = expenses.filter(exp => 
    new Date(exp.end_date || exp.expense_date) >= new Date()
  ).length;

  const navItems: NavItem[] = [
    { icon: <Home className="h-6 w-6" />, label: "Home", path: "/manager-dashboard" },
    { icon: <Users className="h-6 w-6" />, label: "Tenants", path: "/tenants" },
    { icon: <Receipt className="h-6 w-6" />, label: "Expenses", path: "/manager-expenses", badge: pendingExpenses > 0 ? pendingExpenses : undefined },
    { icon: <Building2 className="h-6 w-6" />, label: "Properties", path: "/properties" },
    { icon: <MessageSquare className="h-6 w-6" />, label: "Messages", path: "/messages" },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <div className="hidden md:block">
          <ManagerSidebar />
        </div>

        <div className="flex-1 flex flex-col pb-20 md:pb-0">
          <header className="glass-header sticky top-0 z-50">
            <div className="container mx-auto px-4 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={logo} alt="Hanspace Logo" className="h-10 w-10 rounded-2xl" />
                  <div className="flex flex-col">
                    <span className="text-lg font-bold tracking-tight text-primary-foreground">Hanspace</span>
                    <span className="text-xs text-primary-foreground/70 hidden sm:inline font-medium">Manager Portal</span>
                  </div>
                </div>
                <ProfileDropdown />
              </div>
            </div>
          </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {loading ? (
          <div className="space-y-6">
            <Skeleton className="h-48 w-full rounded-3xl" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <Card key={i} className="stat-card">
                  <CardContent className="p-5">
                    <Skeleton className="h-4 w-24 mb-3" />
                    <Skeleton className="h-10 w-16 mb-1" />
                    <Skeleton className="h-3 w-20" />
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <Card key={i}>
                  <CardContent className="p-5">
                    <Skeleton className="h-16 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Welcome */}
            <div className="mb-2">
              <h1 className="text-2xl md:text-3xl font-bold mb-1">My Portfolio</h1>
              <p className="text-muted-foreground text-sm">Manage {properties.length} {properties.length === 1 ? 'property' : 'properties'}</p>
            </div>

            {/* Portfolio Balance Hero */}
            <div className="balance-card text-primary-foreground">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <p className="text-sm opacity-80 mb-1 font-medium">Monthly Revenue</p>
                  <div className="flex items-center gap-3">
                    <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
                      {showBalance ? `UGX ${(totalRevenue / 1000000).toFixed(1)}M` : "••••••"}
                    </h2>
                    <button
                      onClick={() => setShowBalance(!showBalance)}
                      className="p-2 rounded-xl hover:bg-white/10 transition-colors"
                    >
                      {showBalance ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                    </button>
                  </div>
                  <p className="text-sm opacity-80 mt-2 font-medium">From {totalTenants} occupied units</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
                <div>
                  <p className="text-xs opacity-70 mb-1">Properties</p>
                  <p className="text-xl font-bold">{properties.length}</p>
                </div>
                <div>
                  <p className="text-xs opacity-70 mb-1">Occupancy</p>
                  <p className="text-xl font-bold">{occupancyRate}%</p>
                </div>
                <div>
                  <p className="text-xs opacity-70 mb-1">Expenses</p>
                  <p className="text-xl font-bold">{(totalExpenses / 1000000).toFixed(1)}M</p>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="stat-card">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Properties</p>
                    <div className="circle-icon !w-10 !h-10">
                      <Building2 className="h-5 w-5 text-accent" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold mb-1">{properties.length}</p>
                  <p className="text-xs text-muted-foreground">{totalUnits} units</p>
                </CardContent>
              </Card>
              
              <Card className="stat-card">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Tenants</p>
                    <div className="circle-icon !w-10 !h-10">
                      <Users className="h-5 w-5 text-accent" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold mb-1">{totalTenants}</p>
                  <p className="text-xs text-muted-foreground">{occupancyRate}% occupied</p>
                </CardContent>
              </Card>
              
              <Card className="stat-card">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Revenue</p>
                    <div className="circle-icon !w-10 !h-10">
                      <DollarSign className="h-5 w-5 text-accent" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold mb-1">{(totalRevenue / 1000000).toFixed(1)}M</p>
                  <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
              </Card>
              
              <Card className="stat-card">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Expenses</p>
                    <div className="circle-icon !w-10 !h-10">
                      <Receipt className="h-5 w-5 text-accent" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold mb-1">{(totalExpenses / 1000000).toFixed(1)}M</p>
                  <p className="text-xs text-muted-foreground">{expenses.length} items</p>
                </CardContent>
              </Card>
            </div>

        {/* Quick Actions Grid */}
        <div>
          <h2 className="section-header">Quick Actions</h2>
          <div className="icon-grid">
            <Link to="/tenants">
              <div className="icon-grid-item">
                <div className="circle-icon">
                  <Users className="h-6 w-6 text-accent" />
                </div>
                <span className="text-xs font-semibold text-center">Tenants</span>
              </div>
            </Link>
            
            <Link to="/properties">
              <div className="icon-grid-item">
                <div className="circle-icon">
                  <Building2 className="h-6 w-6 text-accent" />
                </div>
                <span className="text-xs font-semibold text-center">Properties</span>
              </div>
            </Link>
            
            <div className="icon-grid-item" onClick={() => setExpenseModalOpen(true)}>
              <div className="circle-icon">
                <Receipt className="h-6 w-6 text-accent" />
              </div>
              <span className="text-xs font-semibold text-center">Expenses</span>
            </div>
            
            <Link to="/messages">
              <div className="icon-grid-item">
                <div className="circle-icon">
                  <MessageSquare className="h-6 w-6 text-accent" />
                </div>
                <span className="text-xs font-semibold text-center">Messages</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Properties */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-header !mb-0">My Properties</h2>
            <Link to="/properties">
              <Button variant="ghost" size="sm" className="text-accent">
                View all <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
          
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {properties.map((property) => (
                  <div
                    key={property.id}
                    className="list-item-chevron cursor-pointer"
                    onClick={() => {
                      setSelectedPropertyForDetails({ id: property.id, name: property.name });
                      setDetailsModalOpen(true);
                    }}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      {property.image_url && (
                        <img 
                          src={property.image_url} 
                          alt={property.name}
                          className="image-thumbnail"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm mb-1">{property.name}</p>
                        <p className="text-xs text-muted-foreground">{property.location}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="stat-pill">{property.occupied_units || 0}/{property.total_units} units</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-accent text-sm">UGX {((property.monthly_revenue || 0) / 1000000).toFixed(1)}M</p>
                        <p className="text-xs text-muted-foreground">per month</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground ml-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Recent Payments */}
          <div>
            <h2 className="section-header">Recent Payments</h2>
            <Card>
              <CardContent className="p-0">
                {paymentsLoading ? (
                  <div className="divide-y divide-border/50 p-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="py-4 space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    ))}
                  </div>
                ) : payments.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-8 text-center">No recent payments</p>
                ) : (
                  <div className="divide-y divide-border/50">
                    {payments.map((payment) => (
                      <div key={payment.id} className="list-item-chevron">
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{payment.tenant_name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground mt-1">Unit {payment.unit_number || "N/A"}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-sm">UGX {Number(payment.amount).toLocaleString()}</p>
                          <Badge variant={payment.status === "paid" ? "lime" : "secondary"} className="mt-1">
                            {payment.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Expenses */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-header !mb-0">Recent Expenses</h2>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-accent"
                onClick={() => setExpenseModalOpen(true)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <Card>
              <CardContent className="p-0">
                {recentExpenses.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-8 text-center">No expenses recorded</p>
                ) : (
                  <div className="divide-y divide-border/50">
                    {recentExpenses.map((expense) => (
                      <div key={expense.id} className="list-item-chevron">
                        <div className="flex-1">
                          <p className="font-semibold text-sm capitalize">{expense.category}</p>
                          <p className="text-xs text-muted-foreground mt-1">{expense.property_name}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-sm">UGX {expense.amount.toLocaleString()}</p>
                          <Badge variant="outline" className="mt-1 text-xs">
                            {format(new Date(expense.expense_date), "MMM d")}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
          </>
        )}
      </div>

      <BottomNav items={navItems} />
      
      <ExpenseModal
        open={expenseModalOpen}
        onOpenChange={setExpenseModalOpen}
        properties={properties}
        onSuccess={refetchExpenses}
      />
      
      {selectedPropertyForDetails && (
        <PropertyDetailsModal
          open={detailsModalOpen}
          onClose={() => setDetailsModalOpen(false)}
          propertyId={selectedPropertyForDetails.id}
          propertyName={selectedPropertyForDetails.name}
        />
      )}
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ManagerDashboard;
