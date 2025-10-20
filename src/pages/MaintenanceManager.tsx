import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wrench, User, Calendar, Image, Home, Users, Building2, Receipt, MessageSquare } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { useState } from "react";
import { MaintenanceActionModal } from "@/components/modals/MaintenanceActionModal";
import { useToast } from "@/hooks/use-toast";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";
import { useManagerMaintenanceRequests } from "@/hooks/useManagerMaintenanceRequests";
import { useManagerProperties } from "@/hooks/useManagerProperties";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ManagerSidebar } from "@/components/ManagerSidebar";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import logo from "@/assets/logo.png";

const MaintenanceManager = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState<"assign" | "update" | "details">("assign");
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [selectedProperty, setSelectedProperty] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const { toast } = useToast();
  const { data: requests, isLoading } = useManagerMaintenanceRequests();
  const { properties } = useManagerProperties();

  const filteredRequests = requests?.filter(req => {
    if (selectedProperty !== "all" && req.property_id !== selectedProperty) return false;
    if (statusFilter !== "all" && req.status !== statusFilter) return false;
    if (priorityFilter !== "all" && req.priority !== priorityFilter) return false;
    return true;
  });

  const pendingCount = requests?.filter(r => r.status === 'pending').length || 0;
  const inProgressCount = requests?.filter(r => r.status === 'in-progress').length || 0;
  const urgentRequests = filteredRequests?.filter(r => r.priority === 'high' || r.priority === 'emergency') || [];
  const regularRequests = filteredRequests?.filter(r => r.status === 'pending' && r.priority !== 'high' && r.priority !== 'emergency') || [];
  const activeRequests = filteredRequests?.filter(r => r.status === 'in-progress') || [];

  const handleAction = (action: "assign" | "update" | "details", request: any) => {
    setModalAction(action);
    setSelectedRequest(request);
    setModalOpen(true);
  };

  const handleContact = (tenant: string) => {
    toast({ title: "Contact", description: `Contacting ${tenant}` });
  };

  const navItems: NavItem[] = [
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
                    <span className="text-xs text-primary-foreground/70 hidden sm:inline font-medium">Maintenance</span>
                  </div>
                </div>
                <ProfileDropdown />
              </div>
            </div>
          </header>

          <div className="container mx-auto px-4 py-6 space-y-6">
        <h1 className="text-3xl font-bold mb-8">Maintenance Management</h1>

        {/* Status Overview */}
        {isLoading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {[1, 2, 3, 4].map(i => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-4 w-20 mb-2" />
                    <Skeleton className="h-8 w-16" />
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Card key={i}>
                  <CardContent className="p-4 md:p-6">
                    <div className="space-y-3">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
              <Card>
                <CardContent className="p-6">
                  <p className="text-sm text-muted-foreground mb-1">Pending</p>
                  <p className="text-3xl font-bold text-yellow-600">{pendingCount}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <p className="text-sm text-muted-foreground mb-1">In Progress</p>
                  <p className="text-3xl font-bold text-blue-600">{inProgressCount}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <p className="text-sm text-muted-foreground mb-1">Total Requests</p>
                  <p className="text-3xl font-bold text-green-600">{requests?.length || 0}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <p className="text-sm text-muted-foreground mb-1">Urgent</p>
                  <p className="text-3xl font-bold text-red-600">{urgentRequests.length}</p>
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                  <select 
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                  >
                    <option value="all">All Priorities</option>
                    <option value="emergency">Emergency</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                  <select 
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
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
                </div>
              </CardContent>
            </Card>

            {/* Urgent Requests */}
            {urgentRequests.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4 text-red-600">Urgent Requests</h2>
                <div className="space-y-4">
                  {urgentRequests.map(req => (
                    <MaintenanceRequestCard
                      key={req.id}
                      title={req.title}
                      description={req.description}
                      tenant={req.tenant_name}
                      unit={req.unit_number}
                      property={req.property_name}
                      priority={req.priority}
                      status={req.status}
                      submittedTime={new Date(req.submitted_at).toLocaleString()}
                      onAction={handleAction}
                      onContact={handleContact}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Regular Requests */}
            {regularRequests.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4">Pending Requests</h2>
                <div className="space-y-4">
                  {regularRequests.map(req => (
                    <MaintenanceRequestCard
                      key={req.id}
                      title={req.title}
                      description={req.description}
                      tenant={req.tenant_name}
                      unit={req.unit_number}
                      property={req.property_name}
                      priority={req.priority}
                      status={req.status}
                      submittedTime={new Date(req.submitted_at).toLocaleString()}
                      onAction={handleAction}
                      onContact={handleContact}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* In Progress */}
            {activeRequests.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4">In Progress</h2>
                <div className="space-y-4">
                  {activeRequests.map(req => (
                    <MaintenanceRequestCard
                      key={req.id}
                      title={req.title}
                      description={req.description}
                      tenant={req.tenant_name}
                      unit={req.unit_number}
                      property={req.property_name}
                      priority={req.priority}
                      status={req.status}
                      submittedTime={new Date(req.submitted_at).toLocaleString()}
                      technician={req.assigned_to || undefined}
                      onAction={handleAction}
                      onContact={handleContact}
                    />
                  ))}
                </div>
              </div>
            )}

            {filteredRequests?.length === 0 && (
              <div className="text-center py-12">
                <Wrench className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No maintenance requests found</p>
              </div>
            )}
          </>
        )}
          </div>

          <BottomNav items={navItems} />
        </div>
      </div>
      
      <MaintenanceActionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        action={modalAction}
        requestData={selectedRequest}
      />
    </SidebarProvider>
  );
};

const MaintenanceRequestCard = ({ 
  title, 
  description, 
  tenant, 
  unit, 
  property, 
  priority, 
  status,
  submittedTime,
  technician,
  hasAttachments,
  onAction,
  onContact
}: {
  title: string;
  description: string;
  tenant: string;
  unit: string;
  property: string;
  priority: string;
  status: string;
  submittedTime: string;
  technician?: string;
  hasAttachments?: boolean;
  onAction?: (action: "assign" | "update" | "details", data: any) => void;
  onContact?: (tenant: string) => void;
}) => {
  const requestData = { title, description, tenant, unit, property, priority, status, submittedTime };
  const priorityColors = {
    emergency: "border-l-red-700 bg-red-50",
    high: "border-l-red-500",
    medium: "border-l-orange-500",
    low: "border-l-blue-500",
  };

  const statusColors = {
    pending: "bg-yellow-100 text-yellow-800",
    "in-progress": "bg-blue-100 text-blue-800",
    completed: "bg-green-100 text-green-800",
  };

  const priorityBadgeColors = {
    emergency: "bg-red-600 text-white",
    high: "bg-red-500 text-white",
    medium: "bg-orange-500 text-white",
    low: "bg-blue-500 text-white",
  };

  return (
    <Card className={`border-l-4 ${priorityColors[priority as keyof typeof priorityColors]}`}>
      <CardContent className="p-4 md:p-6">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0 w-full">
            <div className="flex items-start gap-2 md:gap-3 mb-2 flex-wrap">
              <Wrench className="h-4 w-4 md:h-5 md:w-5 text-primary flex-shrink-0 mt-1" />
              <h3 className="font-semibold text-base md:text-lg flex-1 min-w-0">{title}</h3>
              <Badge className={priorityBadgeColors[priority as keyof typeof priorityBadgeColors]}>
                {priority}
              </Badge>
              {hasAttachments && <Image className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
            </div>
            <p className="text-sm md:text-base text-muted-foreground mb-3">{description}</p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-xs md:text-sm">
              <div className="flex items-center gap-2">
                <User className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground flex-shrink-0" />
                <span className="truncate">{tenant} - Unit {unit}</span>
              </div>
              <span className="text-muted-foreground hidden sm:inline">{property}</span>
              <div className="flex items-center gap-2">
                <Calendar className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-muted-foreground">{submittedTime}</span>
              </div>
            </div>
            {technician && (
              <p className="text-xs md:text-sm mt-2">
                <span className="text-muted-foreground">Assigned to:</span>
                <span className="font-medium ml-1">{technician}</span>
              </p>
            )}
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 w-full lg:w-auto">
            <Badge className={statusColors[status as keyof typeof statusColors]}>
              {status.replace("-", " ")}
            </Badge>
            <div className="flex flex-wrap gap-2 w-full lg:w-auto">
              {status === "pending" && (
                <>
                  <Button size="sm" className="flex-1 sm:flex-initial text-xs md:text-sm" onClick={() => onAction?.("assign", requestData)}>Assign Technician</Button>
                  <Button size="sm" variant="outline" className="flex-1 sm:flex-initial text-xs md:text-sm" onClick={() => onAction?.("details", requestData)}>View Details</Button>
                </>
              )}
              {status === "in-progress" && (
                <>
                  <Button size="sm" variant="outline" className="flex-1 sm:flex-initial text-xs md:text-sm" onClick={() => onAction?.("update", requestData)}>Update Status</Button>
                  <Button size="sm" variant="outline" className="flex-1 sm:flex-initial text-xs md:text-sm" onClick={() => onContact?.(tenant)}>Contact</Button>
                </>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MaintenanceManager;
