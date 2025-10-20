import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Building2, MapPin, Users, DollarSign, TrendingUp, Wrench, Home, BarChart3, MessageSquare, Trash2, MoreVertical, Receipt } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useMemo } from "react";
import { PropertyModal } from "@/components/modals/PropertyModal";
import { PropertyDetailsModal } from "@/components/modals/PropertyDetailsModal";
import { useToast } from "@/hooks/use-toast";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";
import { usePropertiesData } from "@/hooks/usePropertiesData";
import { usePropertyPerformance } from "@/hooks/usePropertyPerformance";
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
import harunaTowers from "@/assets/haruna-towers.jpeg";
import harunaMall from "@/assets/haruna-mall.jpeg";
import kisenyiApartments from "@/assets/kisenyi-apartments.jpeg";
import harunaEstates from "@/assets/haruna-estates.jpeg";
import nakayizaMarket from "@/assets/nakayiza-market.jpeg";
import segawaMarket from "@/assets/segawa-market.jpeg";
import managerMale from "@/assets/manager-male.jpg";
import managerFemale from "@/assets/manager-female.jpeg";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/AdminSidebar";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import logo from "@/assets/logo.png";

const PropertyOverview = () => {
  const { properties, loading, refetch } = usePropertiesData();
  const { topProperties, loading: performanceLoading } = usePropertyPerformance();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedPropertyForDetails, setSelectedPropertyForDetails] = useState<{ id: string; name: string } | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [propertyToDelete, setPropertyToDelete] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const totalUnits = useMemo(() => properties.reduce((sum, p) => sum + p.total_units, 0), [properties]);
  const totalOccupied = useMemo(() => properties.reduce((sum, p) => sum + (p.occupied_units || 0), 0), [properties]);
  const totalVacant = useMemo(() => totalUnits - totalOccupied, [totalUnits, totalOccupied]);
  const occupancyRate = useMemo(() => totalUnits > 0 ? Math.round((totalOccupied / totalUnits) * 100) : 0, [totalOccupied, totalUnits]);

  const handleAddProperty = () => {
    setModalMode("add");
    setSelectedProperty(null);
    setModalOpen(true);
  };

  const handleViewDetails = (propertyId: string, propertyName: string) => {
    setSelectedPropertyForDetails({ id: propertyId, name: propertyName });
    setDetailsModalOpen(true);
  };

  const handleEdit = (property: any) => {
    setModalMode("edit");
    setSelectedProperty(property);
    setModalOpen(true);
  };

  const handleViewAll = () => {
    toast({
      title: "View All",
      description: "Viewing all maintenance requests",
    });
  };

  const handleDeleteClick = (property: any) => {
    setPropertyToDelete(property);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!propertyToDelete) return;

    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke('delete-property', {
        body: {
          property_id: propertyToDelete.id
        }
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Property deleted successfully.",
      });

      refetch();
      setDeleteDialogOpen(false);
      setPropertyToDelete(null);
    } catch (error: any) {
      console.error('Error deleting property:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete property. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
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
          <header className="glass-header sticky top-0 z-50">
            <div className="container mx-auto px-4 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SidebarTrigger className="md:hidden" />
                  <img src={logo} alt="Hanspace Logo" className="h-10 w-10 rounded-2xl" />
                  <div className="flex flex-col">
                    <span className="text-lg font-bold tracking-tight text-primary-foreground">Hanspace</span>
                    <span className="text-xs text-primary-foreground/70 hidden sm:inline font-medium">Properties</span>
                  </div>
                </div>
                <ProfileDropdown />
              </div>
            </div>
          </header>

          <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">Property Portfolio Overview</h1>
          <Button className="w-full sm:w-auto" onClick={handleAddProperty}>Add New Property</Button>
        </div>

        {/* Portfolio Summary - Enhanced */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6 mb-6 md:mb-8">
          <Link to="/property-overview" className="block">
            <Card className="border-0 cursor-pointer hover:shadow-xl transition-all" style={{ background: 'var(--gradient-card)' }}>
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, hsl(165 45% 14% / 0.15), hsl(165 50% 18% / 0.25))' }}>
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <p className="text-4xl font-bold mb-2">{loading ? "..." : properties.length}</p>
                <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Properties</p>
              </CardContent>
            </Card>
          </Link>
          <Link to="/all-units" className="block">
            <Card className="border-0 cursor-pointer hover:shadow-xl transition-all" style={{ background: 'var(--gradient-card)' }}>
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, hsl(220 70% 50% / 0.15), hsl(220 70% 60% / 0.25))' }}>
                  <Home className="h-6 w-6 text-blue-600" />
                </div>
                <p className="text-4xl font-bold mb-2">{loading ? "..." : totalUnits}</p>
                <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Total Units</p>
              </CardContent>
            </Card>
          </Link>
          <Link to="/occupied-units" className="block">
            <Card className="border-0 cursor-pointer hover:shadow-xl transition-all" style={{ background: 'var(--gradient-lime)' }}>
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center bg-white/20">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <p className="text-4xl font-bold mb-2 text-primary">{loading ? "..." : totalOccupied}</p>
                <p className="text-xs text-primary/70 font-semibold uppercase tracking-wider">Occupied</p>
              </CardContent>
            </Card>
          </Link>
          <Link to="/vacant-units" className="block">
            <Card className="border-0 cursor-pointer hover:shadow-xl transition-all" style={{ background: 'linear-gradient(135deg, hsl(30 90% 55% / 0.9) 0%, hsl(30 85% 50% / 0.95) 100%)' }}>
              <CardContent className="p-6 text-white">
                <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center bg-white/20">
                  <Home className="h-6 w-6" />
                </div>
                <p className="text-4xl font-bold mb-2">{loading ? "..." : totalVacant}</p>
                <p className="text-xs text-white/70 font-semibold uppercase tracking-wider">Vacant</p>
              </CardContent>
            </Card>
          </Link>
          <Card className="border-0" style={{ background: 'var(--gradient-card)' }}>
            <CardContent className="p-6">
              <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center" style={{ background: 'var(--gradient-lime)' }}>
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <div className="flex items-baseline gap-1 mb-2">
                <p className="text-4xl font-bold gradient-text">{loading ? "..." : occupancyRate}</p>
                <span className="text-xl font-bold text-accent">%</span>
              </div>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Occupancy</p>
            </CardContent>
          </Card>
        </div>

        {/* Property Performance - Enhanced */}
        <div className="mb-8">
          <h2 className="section-header">Top Performing Properties</h2>
          {performanceLoading ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">Loading performance data...</CardContent>
            </Card>
          ) : topProperties.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">No property data available</CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {topProperties.map((property, index) => (
                <Card key={property.id} className={`border-0 relative overflow-hidden ${index === 0 ? 'lg:col-span-3' : ''}`} style={{ background: 'var(--gradient-card)' }}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className={`${index === 0 ? 'h-16 w-16' : 'h-12 w-12'} rounded-2xl flex items-center justify-center relative lime-glow`} style={{ background: 'var(--gradient-lime)' }}>
                        {index === 0 && <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-accent text-primary text-xs font-bold flex items-center justify-center">👑</div>}
                        <Building2 className={`${index === 0 ? 'h-8 w-8' : 'h-6 w-6'} text-primary`} />
                      </div>
                      <div className="flex-1">
                        <h3 className={`${index === 0 ? 'text-xl' : 'text-lg'} font-bold mb-1`}>{property.name}</h3>
                        <div className="flex items-center gap-4">
                          <span className="text-xs text-muted-foreground font-semibold">{property.occupancyRate}% Occupancy</span>
                          <div className="flex items-center gap-1 text-xs font-bold text-accent">
                            <TrendingUp className="h-3 w-3" />
                            <span>{property.revenueGrowth > 0 ? `+${property.revenueGrowth}%` : `${property.revenueGrowth}%`}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`${index === 0 ? 'text-2xl' : 'text-xl'} font-bold gradient-text`}>
                          UGX {(property.monthlyRevenue / 1000000).toFixed(1)}M
                        </p>
                        <p className="text-xs text-muted-foreground">Monthly</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Detailed Property List */}
        <div className="space-y-6">
          {loading ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                Loading properties...
              </CardContent>
            </Card>
          ) : properties.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                No properties found. Add your first property to get started.
              </CardContent>
            </Card>
          ) : (
            properties.map(property => (
              <DetailedPropertyCard
                key={property.id}
                name={property.name}
                location={property.location}
                manager={property.manager_name || "Unassigned"}
                managerGender="male"
                propertyImage={property.image_url || harunaTowers}
                totalUnits={property.total_units}
                occupied={property.occupied_units || 0}
                vacant={property.total_units - (property.occupied_units || 0)}
                monthlyRevenue={`UGX ${(property.monthly_revenue || 0).toLocaleString()}`}
                avgRent={`UGX ${Math.round(property.avg_rent || 0).toLocaleString()}`}
                occupancyRate={property.total_units > 0 ? Math.round(((property.occupied_units || 0) / property.total_units) * 100) : 0}
                maintenanceRequests={0}
                status="good"
                propertyData={property}
                onViewDetails={handleViewDetails}
                onEdit={handleEdit}
                onViewAll={handleViewAll}
                onDelete={handleDeleteClick}
              />
            ))
          )}
        </div>
          </div>
          
          <PropertyModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            mode={modalMode}
            propertyData={selectedProperty}
            onSuccess={refetch}
          />

          {selectedPropertyForDetails && (
            <PropertyDetailsModal
              open={detailsModalOpen}
              onClose={() => {
                setDetailsModalOpen(false);
                setSelectedPropertyForDetails(null);
              }}
              propertyId={selectedPropertyForDetails.id}
              propertyName={selectedPropertyForDetails.name}
            />
          )}

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Property?</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete <strong>{propertyToDelete?.name}</strong>?
                  <div className="mt-3 p-3 bg-muted rounded-md">
                    <p className="text-sm">
                      This will permanently delete the property and all its units. This action cannot be undone.
                    </p>
                    {propertyToDelete && (
                      <ul className="mt-2 text-sm space-y-1">
                        <li>• Total Units: {propertyToDelete.total_units}</li>
                        <li>• Location: {propertyToDelete.location}</li>
                      </ul>
                    )}
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteConfirm}
                  disabled={deleting}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleting ? "Deleting..." : "Delete Property"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <BottomNav items={navItems} />
        </div>
      </div>
    </SidebarProvider>
  );
};


const DetailedPropertyCard = ({ 
  name, 
  location, 
  manager,
  managerGender,
  propertyImage,
  totalUnits, 
  occupied, 
  vacant, 
  monthlyRevenue, 
  avgRent,
  occupancyRate,
  maintenanceRequests,
  status,
  propertyData,
  onViewDetails,
  onEdit,
  onViewAll,
  onDelete
}: {
  name: string;
  location: string;
  manager: string;
  managerGender: "male" | "female";
  propertyImage: string;
  totalUnits: number;
  occupied: number;
  vacant: number;
  monthlyRevenue: string;
  avgRent: string;
  occupancyRate: number;
  maintenanceRequests: number;
  status: string;
  propertyData: any;
  onViewDetails?: (id: string, name: string) => void;
  onEdit?: (property: any) => void;
  onViewAll?: () => void;
  onDelete?: (property: any) => void;
}) => {
  const statusColors = {
    excellent: "bg-green-100 text-green-800",
    good: "bg-blue-100 text-blue-800",
    attention: "bg-orange-100 text-orange-800",
  };

  const managerAvatar = managerGender === "male" ? managerMale : managerFemale;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-4 md:p-6">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-4 mb-4 md:mb-6">
          <div className="flex gap-3 md:gap-4 w-full">
            <img 
              src={propertyImage} 
              alt={name}
              className="h-12 w-12 md:h-16 md:w-16 rounded-lg object-cover flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-2">
                <h3 className="text-lg md:text-xl font-semibold">{name}</h3>
                <Badge className={statusColors[status as keyof typeof statusColors]}>
                  {status}
                </Badge>
              </div>
              <div className="flex items-start gap-2 text-muted-foreground mb-1">
                <MapPin className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0 mt-0.5" />
                <span className="text-xs md:text-sm">{location}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <img 
                  src={managerAvatar} 
                  alt={manager}
                  className="h-4 w-4 md:h-5 md:w-5 rounded-full object-cover flex-shrink-0"
                />
                <span className="text-xs md:text-sm">Managed by {manager}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 w-full lg:w-auto flex-shrink-0">
            <Button variant="outline" size="sm" className="flex-1 lg:flex-initial text-xs md:text-sm" onClick={() => onViewDetails?.(propertyData.id, name)}>View Details</Button>
            <Button variant="outline" size="sm" className="flex-1 lg:flex-initial text-xs md:text-sm" onClick={() => onEdit?.(propertyData)}>Edit</Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="text-xs md:text-sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-background z-50">
                <DropdownMenuItem 
                  onClick={() => onDelete?.(propertyData)}
                  className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Property
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-6 pt-4 md:pt-6 border-t">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Total Units</p>
            <p className="text-2xl font-bold">{totalUnits}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Occupied</p>
            <p className="text-2xl font-bold text-green-600">{occupied}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Vacant</p>
            <p className="text-2xl font-bold text-orange-600">{vacant}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Occupancy</p>
            <p className="text-2xl font-bold">{occupancyRate}%</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Monthly Revenue</p>
            <p className="text-xl font-bold">{monthlyRevenue}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Avg. Rent</p>
            <p className="text-xl font-bold">{avgRent}</p>
          </div>
        </div>

        {maintenanceRequests > 0 && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-blue-600" />
              <span className="text-sm">
                <span className="font-semibold text-blue-800">{maintenanceRequests} active maintenance request{maintenanceRequests > 1 ? 's' : ''}</span>
              </span>
            </div>
            <Button variant="link" size="sm" className="text-blue-600" onClick={onViewAll}>View All</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PropertyOverview;
