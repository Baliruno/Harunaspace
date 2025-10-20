import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Users, DollarSign, FileText, BarChart3, Home, MessageSquare, Receipt, Settings, Bell, TrendingUp, Eye, EyeOff, ChevronRight, MapPin, Wrench } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";
import { useEffect, useState } from "react";
import { usePropertiesData } from "@/hooks/usePropertiesData";
import { useManagerExpenses } from "@/hooks/useManagerExpenses";
import { useRecentPayments } from "@/hooks/useRecentPayments";
import { ExpenseModal } from "@/components/modals/ExpenseModal";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import logo from "@/assets/logo.png";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/AdminSidebar";

const AdminDashboard = () => {
  const { properties, loading } = usePropertiesData();
  const { data: expenses = [], refetch: refetchExpenses } = useManagerExpenses();
  const { payments, loading: paymentsLoading } = useRecentPayments(4);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [showBalance, setShowBalance] = useState(true);
  
  const recentExpenses = expenses.slice(0, 4);
  
  useEffect(() => {
    sessionStorage.setItem("userRole", "admin");
  }, []);

  const totalRevenue = properties.reduce((sum, p) => sum + (p.monthly_revenue || 0), 0);
  const totalTenants = properties.reduce((sum, p) => sum + (p.occupied_units || 0), 0);
  const totalUnits = properties.reduce((sum, p) => sum + p.total_units, 0);
  const occupancyRate = totalUnits > 0 ? Math.round((totalTenants / totalUnits) * 100) : 0;
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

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
          {/* Header */}
          <header className="glass-header sticky top-0 z-50">
            <div className="container mx-auto px-4 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={logo} alt="Hanspace Logo" className="h-10 w-10 rounded-2xl" />
                  <div className="flex flex-col">
                    <span className="text-lg font-bold tracking-tight text-primary-foreground">Hanspace</span>
                    <span className="text-xs text-primary-foreground/70 hidden sm:inline font-medium">Admin Portal</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 md:gap-3">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-primary-foreground hover:bg-white/10 h-11 w-11 rounded-2xl relative"
                  >
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-2 right-2 h-2 w-2 bg-accent rounded-full"></span>
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-primary-foreground hover:bg-white/10 h-11 w-11 rounded-2xl"
                  >
                    <Settings className="h-5 w-5" />
                  </Button>
                  <ProfileDropdown />
                </div>
              </div>
            </div>
          </header>

      <div className="container mx-auto px-4 py-6 space-y-6 safe-bottom">
        {/* Welcome Section */}
        <div className="mb-3 animate-in fade-in slide-in-from-top-4 duration-500">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 tracking-tight">Portfolio</h1>
          <p className="text-muted-foreground">Comprehensive property management at your fingertips</p>
        </div>

        {loading ? (
          <div className="space-y-6">
            <Skeleton className="h-48 w-full rounded-3xl" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
            <div className="grid grid-cols-4 gap-2.5 md:gap-3">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        ) : (
          <>
            {/* Portfolio Value Hero Card - Enhanced */}
            <div className="balance-card text-primary-foreground relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full blur-3xl -mr-36 -mt-36"></div>
              <div className="absolute bottom-0 left-0 w-56 h-56 bg-accent/10 rounded-full blur-3xl -ml-28 -mb-28"></div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse"></div>
                      <p className="text-xs opacity-80 font-bold uppercase tracking-widest">Total Portfolio Value</p>
                    </div>
                    <div className="flex items-center gap-4 mb-3">
                      <h2 className="text-5xl md:text-7xl font-black tracking-tighter">
                        {showBalance ? `${(totalRevenue / 1000000).toFixed(1)}M` : "••••••"}
                      </h2>
                      <button
                        onClick={() => setShowBalance(!showBalance)}
                        className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all touch-feedback backdrop-blur-sm"
                      >
                        {showBalance ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                      </button>
                    </div>
                    {showBalance && (
                      <div className="flex items-center gap-2">
                        <p className="text-sm opacity-90 font-semibold">UGX {totalRevenue.toLocaleString()}</p>
                        <span className="text-xs opacity-70">per month</span>
                      </div>
                    )}
                  </div>
                  <div className="h-14 w-14 rounded-3xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                    <TrendingUp className="h-7 w-7" />
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/20">
                  <div className="group">
                    <p className="text-[10px] opacity-70 mb-2 uppercase tracking-wider font-bold">Properties</p>
                    <p className="text-3xl font-black group-hover:scale-105 transition-transform">{properties.length}</p>
                  </div>
                  <div className="group">
                    <p className="text-[10px] opacity-70 mb-2 uppercase tracking-wider font-bold">Occupancy</p>
                    <div className="flex items-baseline gap-1.5 group-hover:scale-105 transition-transform">
                      <p className="text-3xl font-black">{occupancyRate}</p>
                      <span className="text-base opacity-80 font-bold">%</span>
                    </div>
                  </div>
                  <div className="group">
                    <p className="text-[10px] opacity-70 mb-2 uppercase tracking-wider font-bold">Tenants</p>
                    <p className="text-3xl font-black group-hover:scale-105 transition-transform">{totalTenants}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats - Enhanced with Gradients */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
              <Link to="/property-overview" className="block">
                <Card className="stat-card group cursor-pointer relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all" style={{ background: 'var(--gradient-card)' }}>
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <CardContent className="p-5 md:p-6 relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-14 w-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110" style={{ background: 'linear-gradient(135deg, hsl(165 45% 14% / 0.15), hsl(165 50% 18% / 0.25))' }}>
                        <Building2 className="h-7 w-7 text-primary" />
                      </div>
                    </div>
                    <p className="text-4xl md:text-5xl font-black mb-2 tracking-tight">{properties.length}</p>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">Properties</p>
                    <p className="text-xs text-muted-foreground/70">{totalUnits} total units</p>
                  </CardContent>
                </Card>
              </Link>
              
              <Link to="/tenants" className="block">
                <Card className="stat-card group cursor-pointer relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all" style={{ background: 'var(--gradient-card)' }}>
                  <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <CardContent className="p-5 md:p-6 relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-14 w-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110" style={{ background: 'linear-gradient(135deg, hsl(88 85% 55% / 0.15), hsl(88 80% 50% / 0.25))' }}>
                        <Users className="h-7 w-7 text-accent" />
                      </div>
                    </div>
                    <p className="text-4xl md:text-5xl font-black mb-2 tracking-tight">{totalTenants}</p>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">Tenants</p>
                    <p className="text-xs text-muted-foreground/70">{occupancyRate}% occupancy</p>
                  </CardContent>
                </Card>
              </Link>
              
              <Link to="/financial-reports" className="block">
                <Card className="stat-card group cursor-pointer relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all" style={{ background: 'var(--gradient-card)' }}>
                  <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <CardContent className="p-5 md:p-6 relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-14 w-14 rounded-2xl flex items-center justify-center lime-glow transition-transform group-hover:scale-110" style={{ background: 'var(--gradient-lime)' }}>
                        <DollarSign className="h-7 w-7 text-primary" />
                      </div>
                    </div>
                    <p className="text-4xl md:text-5xl font-black mb-2 gradient-text tracking-tight">{(totalRevenue / 1000000).toFixed(1)}M</p>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">Revenue</p>
                    <p className="text-xs text-muted-foreground/70">Per month</p>
                  </CardContent>
                </Card>
              </Link>
              
              <Link to="/manager-expenses" className="block">
                <Card className="stat-card group cursor-pointer relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all" style={{ background: 'var(--gradient-card)' }}>
                  <div className="absolute inset-0 bg-gradient-to-br from-destructive/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <CardContent className="p-5 md:p-6 relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-14 w-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110" style={{ background: 'linear-gradient(135deg, hsl(0 84% 60% / 0.15), hsl(0 70% 50% / 0.25))' }}>
                        <Receipt className="h-7 w-7 text-destructive" />
                      </div>
                    </div>
                    <p className="text-4xl md:text-5xl font-black mb-2 tracking-tight">{(totalExpenses / 1000000).toFixed(1)}M</p>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">Expenses</p>
                    <p className="text-xs text-muted-foreground/70">{expenses.length} recorded</p>
                  </CardContent>
                </Card>
              </Link>
            </div>

        {/* Quick Actions Grid - Enhanced */}
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
          <h2 className="section-header">Quick Actions</h2>
          <div className="grid grid-cols-4 gap-2.5 md:gap-3">
            <Link to="/financial-reports" className="touch-feedback group">
              <div className="action-card flex flex-col items-center gap-2.5 p-4 md:p-5 border border-border/50 hover:border-accent/30 hover:shadow-lg transition-all">
                <div className="h-14 w-14 rounded-2xl flex items-center justify-center relative lime-glow transition-transform group-hover:scale-110 group-active:scale-95" style={{ background: 'var(--gradient-lime)' }}>
                  <FileText className="h-6 w-6 md:h-7 md:w-7 text-primary" />
                </div>
                <span className="text-[10px] md:text-xs font-bold text-center leading-tight">Reports</span>
              </div>
            </Link>
            
            <Link to="/property-overview" className="touch-feedback group">
              <div className="action-card flex flex-col items-center gap-2.5 p-4 md:p-5 border border-border/50 hover:border-primary/30 hover:shadow-lg transition-all">
                <div className="h-14 w-14 rounded-2xl flex items-center justify-center relative transition-transform group-hover:scale-110 group-active:scale-95" style={{ background: 'linear-gradient(135deg, hsl(165 45% 14% / 0.15), hsl(165 50% 18% / 0.25))' }}>
                  <Building2 className="h-6 w-6 md:h-7 md:w-7 text-primary" />
                </div>
                <span className="text-[10px] md:text-xs font-bold text-center leading-tight">Properties</span>
              </div>
            </Link>
            
            <Link to="/user-management" className="touch-feedback group">
              <div className="action-card flex flex-col items-center gap-2.5 p-4 md:p-5 border border-border/50 hover:border-blue-500/30 hover:shadow-lg transition-all">
                <div className="h-14 w-14 rounded-2xl flex items-center justify-center relative transition-transform group-hover:scale-110 group-active:scale-95" style={{ background: 'linear-gradient(135deg, hsl(220 70% 50% / 0.15), hsl(220 70% 60% / 0.25))' }}>
                  <Users className="h-6 w-6 md:h-7 md:w-7 text-blue-600" />
                </div>
                <span className="text-[10px] md:text-xs font-bold text-center leading-tight">Users</span>
              </div>
            </Link>
            
            <Link to="/messages" className="touch-feedback group">
              <div className="action-card flex flex-col items-center gap-2.5 p-4 md:p-5 border border-border/50 hover:border-purple-500/30 hover:shadow-lg transition-all">
                <div className="h-14 w-14 rounded-2xl flex items-center justify-center relative transition-transform group-hover:scale-110 group-active:scale-95" style={{ background: 'linear-gradient(135deg, hsl(280 60% 50% / 0.15), hsl(280 60% 60% / 0.25))' }}>
                  <MessageSquare className="h-6 w-6 md:h-7 md:w-7 text-purple-600" />
                </div>
                <span className="text-[10px] md:text-xs font-bold text-center leading-tight">Messages</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Properties List - Enhanced */}
        <div className="animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-header !mb-0">Properties</h2>
            <Link to="/property-overview">
              <Button variant="ghost" size="sm" className="text-accent font-bold hover:bg-accent/10 touch-feedback">
                View all <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
          
          <div className="space-y-3">
            {properties.slice(0, 4).map((property, index) => {
              const occupancyPercent = property.total_units > 0 
                ? Math.round(((property.occupied_units || 0) / property.total_units) * 100) 
                : 0;
              
              return (
                <Link 
                  key={property.id} 
                  to={`/properties/${property.id}/units`} 
                  className="block touch-feedback group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <Card className="border-0 shadow-md hover:shadow-xl transition-all group-hover:border-accent/20" style={{ background: 'var(--gradient-card)' }}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="relative flex-shrink-0">
                          <img 
                            src={property.image_url || "/placeholder.svg"} 
                            alt={property.name}
                            className="h-24 w-24 rounded-2xl object-cover ring-1 ring-border/50 group-hover:ring-accent/50 transition-all"
                          />
                          <div className="absolute -bottom-2 -right-2 h-10 w-10 rounded-xl bg-accent flex items-center justify-center lime-glow shadow-lg transition-transform group-hover:scale-110">
                            <Building2 className="h-5 w-5 text-primary" />
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-base mb-1.5 truncate group-hover:text-accent transition-colors">{property.name}</h3>
                          <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1.5 truncate">
                            <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                            <span className="truncate">{property.location}</span>
                          </p>
                          
                          <div className="flex items-center gap-2.5 mb-2.5">
                            <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden shadow-inner">
                              <div 
                                className="h-full rounded-full transition-all duration-500 lime-glow" 
                                style={{ 
                                  width: `${occupancyPercent}%`,
                                  background: 'var(--gradient-lime)'
                                }}
                              />
                            </div>
                            <span className="text-xs font-black text-accent tabular-nums">{occupancyPercent}%</span>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground font-medium">
                              {property.occupied_units || 0}/{property.total_units} units
                            </span>
                            <span className="text-base font-black gradient-text tabular-nums">
                              {((property.monthly_revenue || 0) / 1000000).toFixed(1)}M
                            </span>
                          </div>
                        </div>
                        
                        <ChevronRight className="h-6 w-6 text-muted-foreground/50 group-hover:text-accent flex-shrink-0 transition-all group-hover:translate-x-1" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Payments - Enhanced */}
        <div className="animate-in fade-in slide-in-from-bottom-12 duration-700 delay-400">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-header !mb-0">Recent Payments</h2>
            <Link to="/financial-reports">
              <Button variant="ghost" size="sm" className="text-accent font-bold hover:bg-accent/10 touch-feedback">
                View all <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
          
          {!payments || payments.length === 0 ? (
            <Card className="shadow-md" style={{ background: 'var(--gradient-card)' }}>
              <CardContent className="py-16 text-center">
                <div className="h-20 w-20 rounded-3xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="h-10 w-10 text-muted-foreground/40" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">No recent payments</p>
                <p className="text-xs text-muted-foreground/70 mt-1">Payment history will appear here</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {payments.map((payment, index) => (
                <Card 
                  key={payment.id} 
                  className="border-0 shadow-md hover:shadow-lg transition-all touch-feedback group" 
                  style={{ 
                    background: 'var(--gradient-card)',
                    animationDelay: `${index * 50}ms`
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-2xl flex items-center justify-center flex-shrink-0 lime-glow transition-transform group-hover:scale-110" style={{ background: 'var(--gradient-lime)' }}>
                        <DollarSign className="h-6 w-6 text-primary" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm mb-1 truncate">{payment.tenant_name || 'Tenant'}</p>
                        <p className="text-xs text-muted-foreground mb-1 truncate font-medium">
                          {payment.unit_number ? `Unit ${payment.unit_number}` : 'Unit N/A'}
                        </p>
                        <p className="text-xs text-muted-foreground/70">{payment.payment_for_month}</p>
                      </div>
                      
                      <div className="text-right flex-shrink-0">
                        <p className="font-black text-base gradient-text tabular-nums">+{(payment.amount / 1000).toFixed(0)}k</p>
                        <Badge 
                          variant={payment.status === 'completed' ? 'default' : payment.status === 'pending' ? 'secondary' : 'destructive'}
                          className="mt-1.5 text-xs font-bold"
                        >
                          {payment.status}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Recent Expenses - Enhanced */}
        <div className="animate-in fade-in slide-in-from-bottom-12 duration-700 delay-500">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-header !mb-0">Recent Expenses</h2>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-accent font-bold hover:bg-accent/10 touch-feedback"
              onClick={() => setExpenseModalOpen(true)}
            >
              Add expense
            </Button>
          </div>
          
          {recentExpenses.length === 0 ? (
            <Card className="shadow-md" style={{ background: 'var(--gradient-card)' }}>
              <CardContent className="py-16 text-center">
                <div className="h-20 w-20 rounded-3xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                  <Receipt className="h-10 w-10 text-muted-foreground/40" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">No expenses recorded</p>
                <p className="text-xs text-muted-foreground/70 mt-1">Track your property expenses here</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {recentExpenses.map((expense, index) => {
                const categoryIcons: Record<string, any> = {
                  maintenance: Wrench,
                  utilities: Receipt,
                  default: Receipt
                };
                const CategoryIcon = categoryIcons[expense.category] || categoryIcons.default;
                
                return (
                  <Card 
                    key={expense.id} 
                    className="border-0 shadow-md hover:shadow-lg transition-all touch-feedback group" 
                    style={{ 
                      background: 'var(--gradient-card)',
                      animationDelay: `${index * 50}ms`
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110" style={{ background: 'linear-gradient(135deg, hsl(0 84% 60% / 0.15), hsl(0 70% 50% / 0.25))' }}>
                          <CategoryIcon className="h-6 w-6 text-destructive" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm capitalize mb-1 truncate">{expense.category}</p>
                          <p className="text-xs text-muted-foreground mb-1 truncate font-medium">{expense.property_name}</p>
                          <p className="text-xs text-muted-foreground/70 line-clamp-1">{expense.description}</p>
                        </div>
                        
                        <div className="text-right flex-shrink-0">
                          <p className="font-black text-base text-destructive tabular-nums">-{(expense.amount / 1000).toFixed(0)}k</p>
                          <Badge variant="outline" className="mt-1.5 text-xs border-border/50 font-bold">
                            {format(new Date(expense.expense_date), "MMM d")}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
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
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminDashboard;
