import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, CreditCard, Wrench, MessageSquare, FileText, Home, Eye, EyeOff, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";
import { useEffect, useState } from "react";
import { useTenantProfile, useTenantLease, useTenantMaintenanceRequests, useTenantPayments } from "@/hooks/useTenantData";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import logo from "@/assets/logo.png";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TenantSidebar } from "@/components/TenantSidebar";

const TenantDashboard = () => {
  const { data: profile, isLoading: profileLoading } = useTenantProfile();
  const { data: lease } = useTenantLease();
  const { data: maintenanceRequests } = useTenantMaintenanceRequests();
  const { data: payments } = useTenantPayments();
  const [showBalance, setShowBalance] = useState(true);

  useEffect(() => {
    sessionStorage.setItem("userRole", "tenant");
  }, []);

  const activeRequests = maintenanceRequests?.filter((r) => r.status !== "completed").length || 0;
  const latestPayment = payments?.[0];
  const rentDue = latestPayment?.status === "pending" ? latestPayment.amount : 0;
  const nextDueDate = latestPayment?.due_date ? new Date(latestPayment.due_date) : null;
  
  const leaseEndDate = lease?.end_date ? new Date(lease.end_date) : null;
  const monthsRemaining = leaseEndDate
    ? Math.max(0, Math.round((leaseEndDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30)))
    : 0;

  const firstName = profile?.full_name?.split(" ")[0] || "User";
  const initials = profile?.full_name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "U";

  if (profileLoading) {
    return (
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-background">
          <div className="hidden md:block">
            <TenantSidebar />
          </div>
          <div className="flex-1 flex flex-col pb-20 md:pb-0">
            <header className="glass-header sticky top-0 z-50">
              <div className="container mx-auto px-4 py-5">
                <Skeleton className="h-10 w-full" />
              </div>
            </header>
            <div className="container mx-auto px-4 py-6 space-y-6">
              <Skeleton className="h-48 w-full rounded-3xl" />
              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-28 w-full" />
              </div>
            </div>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  const navItems: NavItem[] = [
    { icon: <Home className="h-6 w-6" />, label: "Home", path: "/tenant-dashboard" },
    { icon: <CreditCard className="h-6 w-6" />, label: "Payments", path: "/payments" },
    { icon: <Wrench className="h-6 w-6" />, label: "Maintenance", path: "/maintenance" },
    { icon: <MessageSquare className="h-6 w-6" />, label: "Messages", path: "/messages", badge: 2 },
    { icon: <FileText className="h-6 w-6" />, label: "Documents", path: "/documents" },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <div className="hidden md:block">
          <TenantSidebar />
        </div>

        <div className="flex-1 flex flex-col pb-20 md:pb-0">
          {/* Header */}
          <header className="glass-header sticky top-0 z-50">
            <div className="container mx-auto px-4 py-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <SidebarTrigger className="hidden md:flex text-primary-foreground hover:bg-white/10 rounded-xl" />
                <img src={logo} alt="Hanspace Logo" className="h-10 w-10 rounded-2xl" />
                <div className="flex flex-col">
                  <span className="text-lg font-bold tracking-tight text-primary-foreground">Hanspace</span>
                  <span className="text-xs text-primary-foreground/70 hidden sm:inline font-medium">Tenant Portal</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-white/10 h-11 w-11 rounded-2xl relative">
                  <Bell className="h-5 w-5" />
                  <span className="absolute top-2 right-2 h-2 w-2 bg-accent rounded-full"></span>
                </Button>
                <ProfileDropdown />
              </div>
            </div>
          </header>

          <div className="container mx-auto px-4 py-6 space-y-6">
            {/* Welcome */}
            <div className="mb-2">
              <h1 className="text-2xl md:text-3xl font-bold mb-1">Welcome back, {firstName}!</h1>
              <p className="text-muted-foreground text-sm">
                {lease ? `${(lease.units as any)?.unit_number}, ${(lease.units as any)?.properties?.name}` : "No active lease"}
              </p>
            </div>

            {/* Balance Hero Card */}
            <div className="balance-card text-primary-foreground">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <p className="text-sm opacity-80 mb-1 font-medium">Current Balance</p>
                  <div className="flex items-center gap-3">
                    <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
                      {showBalance ? `UGX ${rentDue.toLocaleString()}` : "••••••"}
                    </h2>
                    <button
                      onClick={() => setShowBalance(!showBalance)}
                      className="p-2 rounded-xl hover:bg-white/10 transition-colors"
                    >
                      {showBalance ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                    </button>
                  </div>
                  {nextDueDate && (
                    <p className="text-sm opacity-80 mt-2 font-medium">
                      Due: {nextDueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  )}
                </div>
              </div>
              
              {rentDue > 0 && (
                <Link to="/payments">
                  <Button 
                    size="lg" 
                    variant="secondary"
                    className="w-full rounded-2xl h-14 text-base font-bold"
                  >
                    Pay Now
                  </Button>
                </Link>
              )}
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="stat-card">
                <CardContent className="p-5">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Maintenance</p>
                  <p className="text-3xl font-bold mb-1">{activeRequests}</p>
                  <p className="text-xs text-muted-foreground font-medium">Active requests</p>
                </CardContent>
              </Card>
              
              <Card className="stat-card">
                <CardContent className="p-5">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Lease Ends</p>
                  <p className="text-3xl font-bold mb-1">{monthsRemaining}mo</p>
                  <p className="text-xs text-muted-foreground font-medium">
                    {leaseEndDate?.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) || "N/A"}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions Grid */}
            <div>
              <h2 className="section-header">Quick Actions</h2>
              <div className="icon-grid">
                <Link to="/payments">
                  <div className="icon-grid-item">
                    <div className="circle-icon">
                      <CreditCard className="h-6 w-6 text-accent" />
                    </div>
                    <span className="text-xs font-semibold text-center">Pay Rent</span>
                  </div>
                </Link>
                
                <Link to="/maintenance">
                  <div className="icon-grid-item">
                    <div className="circle-icon">
                      <Wrench className="h-6 w-6 text-accent" />
                    </div>
                    <span className="text-xs font-semibold text-center">Maintenance</span>
                  </div>
                </Link>
                
                <Link to="/messages">
                  <div className="icon-grid-item">
                    <div className="circle-icon">
                      <MessageSquare className="h-6 w-6 text-accent" />
                    </div>
                    <span className="text-xs font-semibold text-center">Messages</span>
                  </div>
                </Link>
                
                <Link to="/documents">
                  <div className="icon-grid-item">
                    <div className="circle-icon">
                      <FileText className="h-6 w-6 text-accent" />
                    </div>
                    <span className="text-xs font-semibold text-center">Documents</span>
                  </div>
                </Link>
              </div>
            </div>

            {/* Personal Info */}
            <div>
              <h2 className="section-header">Personal Information</h2>
              <Card>
                <CardContent className="p-0">
                  <div className="divide-y divide-border/50">
                    <div className="list-item-chevron">
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground font-medium mb-1">Full Name</p>
                        <p className="text-sm font-semibold">{profile?.full_name || "N/A"}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                    
                    <div className="list-item-chevron">
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground font-medium mb-1">Email</p>
                        <p className="text-sm font-semibold">{profile?.email || "N/A"}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                    
                    <div className="list-item-chevron">
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground font-medium mb-1">Phone</p>
                        <p className="text-sm font-semibold">{profile?.phone || "Not provided"}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                    
                    <div className="list-item-chevron">
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground font-medium mb-1">Unit</p>
                        <p className="text-sm font-semibold">
                          {lease ? `${(lease.units as any)?.unit_number}, ${(lease.units as any)?.properties?.name}` : "N/A"}
                        </p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <BottomNav items={navItems} />
        </div>
      </div>
    </SidebarProvider>
  );
};

export default TenantDashboard;
