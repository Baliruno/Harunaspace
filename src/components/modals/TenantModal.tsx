import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useManagerProperties } from "@/hooks/useManagerProperties";
import { ImageUpload } from "@/components/ui/image-upload";

interface TenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "add" | "edit" | "view";
  tenantData?: any;
}

export const TenantModal = ({ isOpen, onClose, mode, tenantData }: TenantModalProps) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState("");
  const [availableUnits, setAvailableUnits] = useState<any[]>([]);
  const [loadingUnits, setLoadingUnits] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const queryClient = useQueryClient();
  const { properties } = useManagerProperties();

  useEffect(() => {
    if (isOpen) {
      setAvatarUrl(tenantData?.avatar_url || "");
    }
  }, [isOpen, tenantData]);

  useEffect(() => {
    const fetchAvailableUnits = async () => {
      if (!selectedProperty) {
        setAvailableUnits([]);
        return;
      }

      setLoadingUnits(true);
      try {
        const { data, error } = await supabase
          .from("units")
          .select("id, unit_number, monthly_rent")
          .eq("property_id", selectedProperty)
          .eq("status", "vacant")
          .order("unit_number");

        if (error) throw error;
        setAvailableUnits(data || []);
      } catch (error) {
        console.error("Error fetching units:", error);
        toast({
          title: "Error",
          description: "Failed to load available units",
          variant: "destructive",
        });
      } finally {
        setLoadingUnits(false);
      }
    };

    fetchAvailableUnits();
  }, [selectedProperty, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formData = new FormData(e.target as HTMLFormElement);
      const fullName = formData.get("name") as string;
      const email = formData.get("email") as string;
      const phone = formData.get("phone") as string;
      const unitId = formData.get("unit") as string;
      const monthlyRent = formData.get("rent") as string;

      if (mode === "add") {
        // Call edge function to create tenant
        const { data, error } = await supabase.functions.invoke('create-tenant', {
          body: {
            fullName,
            email,
            phone,
            unitId,
            monthlyRent,
          }
        });

        if (error) throw error;
        if (!data.success) throw new Error("Failed to create tenant");

        toast({
          title: "Tenant Added",
          description: "New tenant has been added successfully.",
        });
      }

      // Invalidate queries to refetch data
      queryClient.invalidateQueries({ queryKey: ["manager-tenants"] });
      queryClient.invalidateQueries({ queryKey: ["manager-properties"] });

      onClose();
    } catch (error: any) {
      console.error("Error saving tenant:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to save tenant. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar border-border/50">
        <DialogHeader className="pb-4 border-b border-border/50">
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {mode === "add" ? "Add New Tenant" : mode === "edit" ? "Edit Tenant" : "Tenant Details"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2 space-y-2">
              <Label className="text-sm font-semibold text-foreground/90">Profile Avatar (Optional)</Label>
              <div className="rounded-xl border border-border/50 bg-muted/20 p-4">
                <ImageUpload
                  value={avatarUrl}
                  onChange={setAvatarUrl}
                  bucket="user-avatars"
                  folder={tenantData?.id || undefined}
                  maxSizeMB={2}
                  disabled={mode === "view"}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-semibold text-foreground/90">Full Name</Label>
              <Input 
                name="name" 
                id="name" 
                defaultValue={tenantData?.name} 
                disabled={mode === "view"} 
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all disabled:opacity-60" 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold text-foreground/90">Email (Optional)</Label>
              <Input 
                name="email" 
                id="email" 
                type="email" 
                defaultValue={tenantData?.email} 
                disabled={mode === "view"} 
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all disabled:opacity-60" 
                placeholder="tenant@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-semibold text-foreground/90">Phone</Label>
              <Input 
                name="phone" 
                id="phone" 
                type="tel" 
                defaultValue={tenantData?.phone} 
                disabled={mode === "view"} 
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all disabled:opacity-60" 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="property" className="text-sm font-semibold text-foreground/90">Property</Label>
              <select 
                name="property" 
                id="property" 
                className="w-full h-11 rounded-xl border border-border/60 bg-muted/30 focus:bg-background px-4 transition-all focus:ring-2 focus:ring-accent/20 outline-none disabled:opacity-60" 
                disabled={mode === "view"} 
                required
                value={selectedProperty}
                onChange={(e) => setSelectedProperty(e.target.value)}
              >
                <option value="">Select Property</option>
                {properties.map(property => (
                  <option key={property.id} value={property.id}>{property.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit" className="text-sm font-semibold text-foreground/90">Unit</Label>
              <select 
                name="unit" 
                id="unit" 
                className="w-full h-11 rounded-xl border border-border/60 bg-muted/30 focus:bg-background px-4 transition-all focus:ring-2 focus:ring-accent/20 outline-none disabled:opacity-60" 
                disabled={mode === "view" || !selectedProperty || loadingUnits} 
                required
              >
                <option value="">
                  {!selectedProperty ? "Select a property first" : loadingUnits ? "Loading units..." : "Select Unit"}
                </option>
                {availableUnits.map(unit => (
                  <option key={unit.id} value={unit.id}>
                    Unit {unit.unit_number} - UGX {unit.monthly_rent?.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rent" className="text-sm font-semibold text-foreground/90">Monthly Rent</Label>
              <Input 
                name="rent" 
                id="rent" 
                type="number" 
                defaultValue={tenantData?.rent?.replace('UGX ', '').replace(/,/g, '')} 
                disabled={mode === "view"} 
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all disabled:opacity-60" 
                required 
              />
            </div>
          </div>
          {mode !== "view" && (
            <div className="flex gap-3 justify-end pt-4 border-t border-border/50">
              <Button type="button" variant="outline" onClick={onClose} className="h-11 px-6 rounded-xl font-semibold">
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="h-11 px-6 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
                {isSubmitting ? "Saving..." : mode === "add" ? "Add Tenant" : "Save Changes"}
              </Button>
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
};
