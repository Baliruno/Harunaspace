import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Home, Bed, Bath, Square, DollarSign, Building2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const AllUnits = () => {
  const { data: units, isLoading } = useQuery({
    queryKey: ["all-units"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("units")
        .select(`
          *,
          properties (
            id,
            name,
            location
          )
        `)
        .order("property_id")
        .order("unit_number");
      
      if (error) throw error;
      return data;
    },
  });

  const totalUnits = units?.length || 0;
  const occupied = units?.filter(u => u.status === "occupied").length || 0;
  const vacant = units?.filter(u => u.status === "vacant").length || 0;
  const occupancyRate = totalUnits > 0 ? Math.round((occupied / totalUnits) * 100) : 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-primary-foreground shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2">
            <Link to="/property-overview">
              <Button variant="ghost" size="sm" className="text-primary-foreground hover:bg-primary-foreground/10">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <span className="font-semibold ml-4">All Units</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">All Property Units</h1>
          <p className="text-muted-foreground">Complete overview of all units across properties</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="border-0" style={{ background: 'var(--gradient-card)' }}>
            <CardContent className="p-6">
              <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, hsl(220 70% 50% / 0.15), hsl(220 70% 60% / 0.25))' }}>
                <Home className="h-6 w-6 text-blue-600" />
              </div>
              <p className="text-4xl font-bold mb-2">{totalUnits}</p>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Total Units</p>
            </CardContent>
          </Card>
          <Card className="border-0" style={{ background: 'var(--gradient-lime)' }}>
            <CardContent className="p-6">
              <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center bg-white/20">
                <Home className="h-6 w-6 text-primary" />
              </div>
              <p className="text-4xl font-bold mb-2 text-primary">{occupied}</p>
              <p className="text-xs text-primary/70 font-semibold uppercase tracking-wider">Occupied</p>
            </CardContent>
          </Card>
          <Card className="border-0" style={{ background: 'linear-gradient(135deg, hsl(30 90% 55% / 0.9) 0%, hsl(30 85% 50% / 0.95) 100%)' }}>
            <CardContent className="p-6 text-white">
              <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center bg-white/20">
                <Home className="h-6 w-6" />
              </div>
              <p className="text-4xl font-bold mb-2">{vacant}</p>
              <p className="text-xs text-white/70 font-semibold uppercase tracking-wider">Vacant</p>
            </CardContent>
          </Card>
          <Card className="border-0" style={{ background: 'var(--gradient-card)' }}>
            <CardContent className="p-6">
              <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center" style={{ background: 'var(--gradient-lime)' }}>
                <Home className="h-6 w-6 text-primary" />
              </div>
              <div className="flex items-baseline gap-1 mb-2">
                <p className="text-4xl font-bold gradient-text">{occupancyRate}</p>
                <span className="text-xl font-bold text-accent">%</span>
              </div>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Occupancy</p>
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
                      <Skeleton className="h-6 w-3/4" />
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-20" />
                      </div>
                      <Skeleton className="h-4 w-32" />
                    </div>
                    <Skeleton className="h-9 w-28" />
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
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{unit.properties?.name}</span>
                        </div>
                        <span className="text-muted-foreground">•</span>
                        <h3 className="text-xl font-semibold">Unit {unit.unit_number}</h3>
                        <Badge className={unit.status === "occupied" ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}>
                          {unit.status}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Home className="h-4 w-4" />
                          <span>{unit.unit_type}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Bed className="h-4 w-4" />
                          <span>{unit.bedrooms} bed</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Bath className="h-4 w-4" />
                          <span>{unit.bathrooms} bath</span>
                        </div>
                        {unit.size_sqft && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Square className="h-4 w-4" />
                            <span>{unit.size_sqft} sq ft</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-primary" />
                          <span className="font-semibold">UGX {Number(unit.monthly_rent).toLocaleString()}/month</span>
                        </div>
                        {unit.floor && (
                          <span className="text-sm text-muted-foreground">Floor: {unit.floor}</span>
                        )}
                      </div>
                    </div>

                    <div className="w-full md:w-auto">
                      <Link to={`/properties/${unit.property_id}/units`}>
                        <Button variant="outline" size="sm" className="w-full">
                          View Property
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              <Home className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No units found</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AllUnits;
