import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, MapPin, DollarSign, Users, Home, Receipt, MessageSquare } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { PropertyModal } from "@/components/modals/PropertyModal";
import { useToast } from "@/hooks/use-toast";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";
import { useProperties, usePropertyStats } from "@/hooks/useProperties";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ManagerSidebar } from "@/components/ManagerSidebar";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import logo from "@/assets/logo.png";

const Properties = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { data: properties, isLoading } = useProperties();
  const stats = usePropertyStats(properties);

  const handleEdit = (property: any) => {
    setModalMode("edit");
    setSelectedProperty(property);
    setModalOpen(true);
  };

  const handleViewUnits = (propertyId: string) => {
    navigate(`/properties/${propertyId}/units`);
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
                    <span className="text-xs text-primary-foreground/70 hidden sm:inline font-medium">Properties</span>
                  </div>
                </div>
                <ProfileDropdown />
              </div>
            </div>
          </header>

          <div className="container mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">Property Listings</h1>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Units</p>
                  <p className="text-2xl font-bold">{stats.totalUnits}</p>
                </div>
                <Building2 className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Occupied</p>
                  <p className="text-2xl font-bold">{stats.occupied}</p>
                </div>
                <Users className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Vacant</p>
                  <p className="text-2xl font-bold">{stats.vacant}</p>
                </div>
                <Building2 className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Occupancy Rate</p>
                  <p className="text-2xl font-bold">{stats.occupancyRate}%</p>
                </div>
                <DollarSign className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Properties List */}
        {isLoading ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <Card key={i}>
                <CardContent className="p-4 md:p-6">
                  <div className="flex gap-3 md:gap-4 mb-4">
                    <Skeleton className="h-16 w-16 md:h-20 md:w-20 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-6 w-48" />
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4 pt-4 border-t">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : properties && properties.length > 0 ? (
          <div className="space-y-6">
            {properties.map((property) => {
              const units = property.units || [];
              const occupied = units.filter((u) => u.status === "occupied").length;
              const vacant = units.filter((u) => u.status === "vacant").length;
              const totalRevenue = units
                .filter((u) => u.status === "occupied")
                .reduce((sum, u) => sum + Number(u.monthly_rent), 0);
              const avgRent = units.length > 0
                ? units.reduce((sum, u) => sum + Number(u.monthly_rent), 0) / units.length
                : 0;

              return (
                <PropertyCard
                  key={property.id}
                  propertyId={property.id}
                  name={property.name}
                  location={property.location}
                  totalUnits={units.length}
                  occupied={occupied}
                  vacant={vacant}
                  monthlyRevenue={`UGX ${totalRevenue.toLocaleString()}`}
                  avgRent={`UGX ${avgRent.toLocaleString()}`}
                  image={property.image_url || ""}
                  onViewUnits={handleViewUnits}
                  onEdit={(data) => handleEdit({ ...data, id: property.id })}
                />
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No properties found</p>
          </div>
        )}
          </div>

          <BottomNav items={navItems} />
        </div>
      </div>
      
      <PropertyModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        mode={modalMode}
        propertyData={selectedProperty}
      />
    </SidebarProvider>
  );
};

const PropertyCard = ({ propertyId, name, location, totalUnits, occupied, vacant, monthlyRevenue, avgRent, image, onViewUnits, onEdit }: {
  propertyId: string;
  name: string;
  location: string;
  totalUnits: number;
  occupied: number;
  vacant: number;
  monthlyRevenue: string;
  avgRent: string;
  image: string;
  onViewUnits?: (propertyId: string) => void;
  onEdit?: (property: any) => void;
}) => {
  const occupancyRate = totalUnits > 0 ? Math.round((occupied / totalUnits) * 100) : 0;
  const propertyData = { name, location, totalUnits, occupied, vacant, monthlyRevenue, avgRent };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-4 md:p-6">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-4">
          <div className="flex gap-3 md:gap-4 w-full sm:w-auto">
            <div className="h-16 w-16 md:h-20 md:w-20 rounded-lg overflow-hidden flex-shrink-0">
              <img 
                src={image} 
                alt={name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg md:text-xl font-semibold mb-1">{name}</h3>
              <div className="flex items-center gap-2 text-muted-foreground mb-2 md:mb-3">
                <MapPin className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                <span className="text-xs md:text-sm truncate">{location}</span>
              </div>
              <Badge className={occupancyRate >= 90 ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                {occupancyRate}% Occupied
              </Badge>
            </div>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button variant="outline" size="sm" className="flex-1 sm:flex-initial text-xs md:text-sm" onClick={() => onViewUnits?.(propertyId)}>
              Manage Units
            </Button>
            <Button variant="outline" size="sm" className="flex-1 sm:flex-initial text-xs md:text-sm" onClick={() => onEdit?.(propertyData)}>Edit</Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4 pt-4 border-t">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Total Units</p>
            <p className="text-lg font-semibold">{totalUnits}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Occupied</p>
            <p className="text-lg font-semibold text-green-600">{occupied}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Vacant</p>
            <p className="text-lg font-semibold text-orange-600">{vacant}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Monthly Revenue</p>
            <p className="text-lg font-semibold">{monthlyRevenue}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Avg. Rent</p>
            <p className="text-lg font-semibold">{avgRent}</p>
          </div>
        </div>

        {vacant > 0 && (
          <div className="mt-4 p-3 bg-orange-50 rounded-lg">
            <p className="text-sm">
              <span className="font-semibold text-orange-800">{vacant} vacant unit{vacant > 1 ? 's' : ''}</span>
              <span className="text-muted-foreground"> - Update listings or schedule viewings</span>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Properties;
