import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Home, Square, DollarSign } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { UnitModal } from "@/components/modals/UnitModal";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const PropertyUnits = () => {
  const { propertyId } = useParams<{ propertyId: string }>();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit" | "view">("add");
  const [selectedUnit, setSelectedUnit] = useState<any>(null);
  const { toast } = useToast();

  const { data: property, isLoading: propertyLoading } = useQuery({
    queryKey: ["property", propertyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("id", propertyId)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!propertyId,
  });

  const { data: units, isLoading: unitsLoading } = useQuery({
    queryKey: ["property-units", propertyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("units")
        .select("*")
        .eq("property_id", propertyId)
        .order("unit_number");
      
      if (error) throw error;
      return data;
    },
    enabled: !!propertyId,
  });

  const handleAddUnit = () => {
    setModalMode("add");
    setSelectedUnit(null);
    setModalOpen(true);
  };

  const handleEditUnit = (unit: any) => {
    setModalMode("edit");
    setSelectedUnit(unit);
    setModalOpen(true);
  };

  const handleViewUnit = (unit: any) => {
    setModalMode("view");
    setSelectedUnit(unit);
    setModalOpen(true);
  };

  const isLoading = propertyLoading || unitsLoading;
  const occupied = units?.filter(u => u.status === "occupied").length || 0;
  const vacant = units?.filter(u => u.status === "vacant").length || 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2">
            <Link to="/properties">
              <Button variant="ghost" size="sm" className="text-primary-foreground hover:bg-primary-foreground/10">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <span className="font-semibold ml-4">{property?.name} - Units</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{property?.name}</h1>
            <p className="text-muted-foreground">{property?.location}</p>
          </div>
          <Button onClick={handleAddUnit}>
            <Plus className="h-4 w-4 mr-2" />
            Add Unit
          </Button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Total Units</p>
              <p className="text-2xl font-bold">{units?.length || 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Occupied</p>
              <p className="text-2xl font-bold text-green-600">{occupied}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Vacant</p>
              <p className="text-2xl font-bold text-orange-600">{vacant}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Occupancy Rate</p>
              <p className="text-2xl font-bold">
                {units?.length ? Math.round((occupied / units.length) * 100) : 0}%
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Units List */}
        {isLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <Card key={i}>
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 space-y-3">
                      <Skeleton className="h-6 w-32" />
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-20" />
                      </div>
                      <Skeleton className="h-4 w-32" />
                    </div>
                    <div className="flex gap-2">
                      <Skeleton className="h-9 w-16" />
                      <Skeleton className="h-9 w-16" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : units && units.length > 0 ? (
          <div className="grid gap-4">
            {units.map((unit) => (
              <Card key={unit.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4 md:p-6">
                  <div className="flex flex-col md:flex-row items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-xl font-semibold">Unit {unit.unit_number}</h3>
                        <Badge className={unit.status === "occupied" ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}>
                          {unit.status}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Home className="h-4 w-4" />
                          <span className="capitalize">{unit.unit_type?.replace('-', ' ') || 'N/A'}</span>
                        </div>
                        {unit.size_sqft && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Square className="h-4 w-4" />
                            <span>{unit.size_sqft} sq ft</span>
                          </div>
                        )}
                        {unit.floor && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span className="font-medium">Floor: {unit.floor}</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-primary" />
                        <span className="font-semibold">UGX {Number(unit.monthly_rent).toLocaleString()}/month</span>
                      </div>
                    </div>

                    <div className="flex gap-2 w-full md:w-auto">
                      <Button variant="outline" size="sm" className="flex-1 md:flex-initial" onClick={() => handleViewUnit(unit)}>
                        View
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1 md:flex-initial" onClick={() => handleEditUnit(unit)}>
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Home className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No units added yet</p>
            <Button onClick={handleAddUnit}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Unit
            </Button>
          </div>
        )}
      </div>
      
      {propertyId && (
        <UnitModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          mode={modalMode}
          propertyId={propertyId}
          unitData={selectedUnit}
        />
      )}
    </div>
  );
};

export default PropertyUnits;
