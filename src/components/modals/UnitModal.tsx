import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

interface UnitModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "add" | "edit" | "view";
  propertyId: string;
  unitData?: any;
}

export const UnitModal = ({ isOpen, onClose, mode, propertyId, unitData }: UnitModalProps) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formData = new FormData(e.target as HTMLFormElement);
      const unitNumber = formData.get("unitNumber") as string;
      const unitType = formData.get("unitType") as string;
      const monthlyRent = parseFloat(formData.get("monthlyRent") as string);
      const sizeSqft = formData.get("sizeSqft") ? parseFloat(formData.get("sizeSqft") as string) : null;
      const floor = formData.get("floor") as string || null;

      if (mode === "add") {
        const { error } = await supabase
          .from("units")
          .insert({
            property_id: propertyId,
            unit_number: unitNumber,
            unit_type: unitType,
            monthly_rent: monthlyRent,
            size_sqft: sizeSqft,
            floor,
            status: "vacant",
          });

        if (error) throw error;

        toast({
          title: "Unit Added",
          description: "New unit has been added successfully.",
        });
      } else if (mode === "edit" && unitData?.id) {
        const { error } = await supabase
          .from("units")
          .update({
            unit_number: unitNumber,
            unit_type: unitType,
            monthly_rent: monthlyRent,
            size_sqft: sizeSqft,
            floor,
          })
          .eq("id", unitData.id);

        if (error) throw error;

        toast({
          title: "Unit Updated",
          description: "Unit information has been updated.",
        });
      }

      // Invalidate queries to refetch data
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["manager-properties"] });

      onClose();
    } catch (error: any) {
      console.error("Error saving unit:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to save unit. Please try again.",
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
            {mode === "add" ? "Add New Unit" : mode === "edit" ? "Edit Unit" : "Unit Details"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label htmlFor="unitNumber" className="text-sm font-semibold text-foreground/90">Unit Number *</Label>
              <Input 
                name="unitNumber" 
                id="unitNumber" 
                defaultValue={unitData?.unit_number} 
                disabled={mode === "view"} 
                required 
                placeholder="e.g., 101, A1, etc."
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all disabled:opacity-60"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unitType" className="text-sm font-semibold text-foreground/90">Unit Type *</Label>
              <select 
                name="unitType" 
                id="unitType" 
                className="w-full h-11 rounded-xl border border-border/60 bg-muted/30 focus:bg-background px-4 transition-all focus:ring-2 focus:ring-accent/20 outline-none disabled:opacity-60"
                disabled={mode === "view"}
                defaultValue={unitData?.unit_type}
                required
              >
                <option value="">Select Type</option>
                <option value="shop">Shop/Retail</option>
                <option value="office">Office</option>
                <option value="warehouse">Warehouse</option>
                <option value="restaurant">Restaurant</option>
                <option value="showroom">Showroom</option>
                <option value="kiosk">Kiosk</option>
                <option value="stall">Market Stall</option>
                <option value="commercial-space">Commercial Space</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="monthlyRent" className="text-sm font-semibold text-foreground/90">Monthly Rent (UGX) *</Label>
              <Input 
                name="monthlyRent" 
                id="monthlyRent" 
                type="number" 
                min="0"
                defaultValue={unitData?.monthly_rent} 
                disabled={mode === "view"} 
                required 
                placeholder="e.g., 500000"
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all disabled:opacity-60"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sizeSqft" className="text-sm font-semibold text-foreground/90">Size (sq ft)</Label>
              <Input 
                name="sizeSqft" 
                id="sizeSqft" 
                type="number" 
                min="0"
                defaultValue={unitData?.size_sqft} 
                disabled={mode === "view"} 
                placeholder="e.g., 850"
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all disabled:opacity-60"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="floor" className="text-sm font-semibold text-foreground/90">Floor</Label>
              <Input 
                name="floor" 
                id="floor" 
                defaultValue={unitData?.floor} 
                disabled={mode === "view"} 
                placeholder="e.g., 1, Ground, Basement"
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all disabled:opacity-60"
              />
            </div>
          </div>
          {mode !== "view" && (
            <div className="flex gap-3 justify-end pt-4 border-t border-border/50">
              <Button type="button" variant="outline" onClick={onClose} className="h-11 px-6 rounded-xl font-semibold">
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="h-11 px-6 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
                {isSubmitting ? "Saving..." : mode === "add" ? "Add Unit" : "Save Changes"}
              </Button>
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
};
