import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Mail, Phone, Home, DollarSign, Users, Building2, Receipt, MessageSquare, Trash2, MoreVertical, BarChart3 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { useState } from "react";
import { TenantModal } from "@/components/modals/TenantModal";
import { PaymentRecordModal } from "@/components/modals/PaymentRecordModal";
import { useToast } from "@/hooks/use-toast";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";
import { useManagerTenants } from "@/hooks/useManagerTenants";
import { useManagerProperties } from "@/hooks/useManagerProperties";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ManagerSidebar } from "@/components/ManagerSidebar";
import { AdminSidebar } from "@/components/AdminSidebar";
import { useUserRoleFromDB } from "@/hooks/useUserRoleFromDB";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import logo from "@/assets/logo.png";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";

const Tenants = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit" | "view">("add");
  const [selectedTenant, setSelectedTenant] = useState<any>(null);
  const [selectedProperty, setSelectedProperty] = useState<string>("all");
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedTenantForPayment, setSelectedTenantForPayment] = useState<any>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [tenantToDelete, setTenantToDelete] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();
  const { data: tenants, isLoading, refetch } = useManagerTenants();
  const { properties } = useManagerProperties();
  const { role } = useUserRoleFromDB();

  // Apply all filters
  const filteredTenants = tenants?.filter(tenant => {
    // Property filter
    const matchesProperty = selectedProperty === "all" || tenant.property_id === selectedProperty;
    
    // Payment status filter
    const matchesPaymentStatus = selectedPaymentStatus === "all" || tenant.payment_status === selectedPaymentStatus;
    
    // Search filter (name, unit, email)
    const matchesSearch = searchQuery === "" || 
      tenant.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.unit_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesProperty && matchesPaymentStatus && matchesSearch;
  });

  const handleAddTenant = () => {
    setModalMode("add");
    setSelectedTenant(null);
    setModalOpen(true);
  };

  const handleViewDetails = (tenant: any) => {
    setModalMode("view");
    setSelectedTenant(tenant);
    setModalOpen(true);
  };

  const handleContact = (tenant: any) => {
    toast({
      title: "Contact Tenant",
      description: `Opening contact options for ${tenant.name}`,
    });
  };

  const handleRecordPayment = (tenant: any) => {
    setSelectedTenantForPayment(tenant);
    setPaymentModalOpen(true);
  };

  const handleDeleteClick = (tenant: any) => {
    setTenantToDelete(tenant);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!tenantToDelete) return;

    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke('delete-user', {
        body: {
          user_id: tenantToDelete.id,
          user_type: 'tenant'
        }
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Tenant removed successfully. Unit is now vacant.",
      });

      refetch();
      setDeleteDialogOpen(false);
      setTenantToDelete(null);
    } catch (error: any) {
      console.error('Error deleting tenant:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete tenant. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  const navItems: NavItem[] = role === "admin" ? [
    { icon: <Home className="h-6 w-6" />, label: "Home", path: "/admin-dashboard" },
    { icon: <BarChart3 className="h-6 w-6" />, label: "Reports", path: "/financial-reports" },
    { icon: <Building2 className="h-6 w-6" />, label: "Properties", path: "/property-overview" },
    { icon: <Users className="h-6 w-6" />, label: "Users", path: "/user-management" },
    { icon: <Users className="h-6 w-6" />, label: "Tenants", path: "/tenants" },
    { icon: <Receipt className="h-6 w-6" />, label: "Expenses", path: "/manager-expenses" },
  ] : [
    { icon: <Home className="h-6 w-6" />, label: "Home", path: "/manager-dashboard" },
    { icon: <Users className="h-6 w-6" />, label: "Tenants", path: "/tenants" },
    { icon: <Receipt className="h-6 w-6" />, label: "Expenses", path: "/manager-expenses" },
    { icon: <Building2 className="h-6 w-6" />, label: "Properties", path: "/properties" },
    { icon: <MessageSquare className="h-6 w-6" />, label: "Messages", path: "/messages" },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <div className="hidden md:block">
          {role === "admin" ? <AdminSidebar /> : <ManagerSidebar />}
        </div>

        <div className="flex-1 flex flex-col pb-20 md:pb-0">
          <header className="glass-header sticky top-0 z-50">
            <div className="container mx-auto px-4 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={logo} alt="Hanspace Logo" className="h-10 w-10 rounded-2xl" />
                  <div className="flex flex-col">
                    <span className="text-lg font-bold tracking-tight text-primary-foreground">Hanspace</span>
                    <span className="text-xs text-primary-foreground/70 hidden sm:inline font-medium">Tenants</span>
                  </div>
                </div>
                <ProfileDropdown />
              </div>
            </div>
          </header>

          <div className="container mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">Tenant Management</h1>
          <Button className="w-full sm:w-auto" onClick={handleAddTenant}>Add New Tenant</Button>
        </div>

        {/* Search & Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-3 md:gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by name, unit, or email..." 
                  className="pl-10 text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select 
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={selectedProperty}
                onChange={(e) => setSelectedProperty(e.target.value)}
              >
                <option value="all">All Properties</option>
                {properties.map(property => (
                  <option key={property.id} value={property.id}>{property.name}</option>
                ))}
              </select>
              <select 
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={selectedPaymentStatus}
                onChange={(e) => setSelectedPaymentStatus(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Tenants List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Card key={i}>
                <CardContent className="p-4 md:p-6">
                  <div className="flex gap-3 md:gap-4">
                    <Skeleton className="h-10 w-10 md:h-12 md:w-12 rounded-full" />
                    <div className="flex-1 space-y-3">
                      <Skeleton className="h-5 w-48" />
                      <div className="grid sm:grid-cols-2 gap-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                      </div>
                      <div className="flex gap-3">
                        <Skeleton className="h-6 w-16 rounded-full" />
                        <Skeleton className="h-4 w-32" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredTenants && filteredTenants.length > 0 ? (
          <div className="space-y-4">
            {filteredTenants.map((tenant) => (
              <TenantCard
                key={tenant.id}
                name={tenant.full_name}
                email={tenant.email}
                phone={tenant.phone || "N/A"}
                unit={tenant.unit_number}
                property={tenant.property_name}
                rent={`UGX ${tenant.monthly_rent.toLocaleString()}`}
                paymentStatus={tenant.payment_status}
                leaseEnd={new Date(tenant.lease_end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                onViewDetails={handleViewDetails}
                onContact={handleContact}
                onRecordPayment={handleRecordPayment}
                onDelete={handleDeleteClick}
                tenantData={{ ...tenant, lease_id: tenant.lease_id }}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No tenants found</p>
          </div>
        )}
          </div>

          <BottomNav items={navItems} />
        </div>
      </div>
      
      <TenantModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        mode={modalMode}
        tenantData={selectedTenant}
      />

      <PaymentRecordModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        tenantId={selectedTenantForPayment?.id}
        tenantName={selectedTenantForPayment?.full_name}
        leaseId={selectedTenantForPayment?.lease_id}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Tenant?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove <strong>{tenantToDelete?.full_name}</strong>? 
              Their unit will become vacant and available for new tenants.
              {tenantToDelete && (
                <div className="mt-3 p-3 bg-muted rounded-md">
                  <ul className="text-sm space-y-1">
                    <li>• Unit: {tenantToDelete.unit_number}</li>
                    <li>• Property: {tenantToDelete.property_name}</li>
                    <li>• Lease End: {new Date(tenantToDelete.lease_end).toLocaleDateString()}</li>
                  </ul>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Removing..." : "Remove Tenant"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarProvider>
  );
};

const TenantCard = ({ name, email, phone, unit, property, rent, paymentStatus, leaseEnd, onViewDetails, onContact, onRecordPayment, onDelete, tenantData }: {
  name: string;
  email: string;
  phone: string;
  unit: string;
  property: string;
  rent: string;
  paymentStatus: string;
  leaseEnd: string;
  onViewDetails?: (tenant: any) => void;
  onContact?: (tenant: any) => void;
  onRecordPayment?: (tenant: any) => void;
  onDelete?: (tenant: any) => void;
  tenantData: any;
}) => {
  const statusColors = {
    paid: "bg-green-100 text-green-800",
    pending: "bg-yellow-100 text-yellow-800",
    overdue: "bg-red-100 text-red-800",
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-4 md:p-6">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-4">
          <div className="flex gap-3 md:gap-4 flex-1 w-full">
            <div className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-base md:text-lg font-semibold flex-shrink-0">
              {name.split(" ").map(n => n[0]).join("")}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base md:text-lg mb-2">{name}</h3>
              <div className="grid sm:grid-cols-2 gap-2 text-xs md:text-sm text-muted-foreground">
                <div className="flex items-center gap-2 truncate">
                  <Mail className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                  <span className="truncate">{email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                  {phone}
                </div>
                <div className="flex items-center gap-2 truncate">
                  <Home className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                  <span className="truncate">Unit {unit}, {property}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                  {rent}/month
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3 md:gap-4">
                <Badge className={statusColors[paymentStatus as keyof typeof statusColors]}>
                  {paymentStatus}
                </Badge>
                <span className="text-xs text-muted-foreground">Lease ends: {leaseEnd}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
            <Button variant="outline" size="sm" className="flex-1 lg:flex-initial text-xs md:text-sm" onClick={() => onViewDetails?.(tenantData)}>View Details</Button>
            <Button variant="outline" size="sm" className="flex-1 lg:flex-initial text-xs md:text-sm" onClick={() => onContact?.(tenantData)}>Contact</Button>
            <Button size="sm" className="flex-1 lg:flex-initial text-xs md:text-sm" onClick={() => onRecordPayment?.(tenantData)}>Record Payment</Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="text-xs md:text-sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-background z-50">
                <DropdownMenuItem 
                  onClick={() => onDelete?.(tenantData)}
                  className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remove Tenant
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default Tenants;
