import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ImageUpload } from "@/components/ui/image-upload";

interface PropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "add" | "edit";
  propertyData?: any;
  onSuccess?: () => void;
}

export const PropertyModal = ({ isOpen, onClose, mode, propertyData, onSuccess }: PropertyModalProps) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    setImageUrl(propertyData?.image_url || "");
  }, [propertyData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formData = new FormData(e.target as HTMLFormElement);
      
      const propertyType = formData.get("property_type") as string;
      const propertyPayload = {
        name: formData.get("name") as string,
        location: formData.get("location") as string,
        property_type: (propertyType === "warehouse" ? "commercial" : propertyType) as "apartment" | "commercial" | "market" | "office",
        total_units: parseInt(formData.get("units") as string),
        description: formData.get("description") as string || null,
        image_url: imageUrl || null,
      };

      if (mode === "add") {
        const { error } = await supabase
          .from('properties')
          .insert(propertyPayload);

        if (error) throw error;

        toast({
          title: "Property Added",
          description: "New property has been added successfully.",
        });
      } else {
        const { error } = await supabase
          .from('properties')
          .update(propertyPayload)
          .eq('id', propertyData.id);

        if (error) throw error;

        toast({
          title: "Property Updated",
          description: "Property information has been updated.",
        });
      }

      onSuccess?.();
      onClose();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred",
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
            {mode === "add" ? "Add New Property" : "Edit Property"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-semibold text-foreground/90">Property Name</Label>
              <Input 
                id="name" 
                name="name" 
                defaultValue={propertyData?.name} 
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location" className="text-sm font-semibold text-foreground/90">Location</Label>
              <Input 
                id="location" 
                name="location" 
                defaultValue={propertyData?.location} 
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="property_type" className="text-sm font-semibold text-foreground/90">Property Type</Label>
              <select 
                id="property_type" 
                name="property_type" 
                defaultValue={propertyData?.property_type || "apartment"} 
                className="w-full h-11 rounded-xl border border-border/60 bg-muted/30 focus:bg-background px-4 transition-all focus:ring-2 focus:ring-accent/20 outline-none" 
                required
              >
                <option value="apartment">Apartment</option>
                <option value="commercial">Commercial</option>
                <option value="market">Market</option>
                <option value="office">Office</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="units" className="text-sm font-semibold text-foreground/90">Total Units</Label>
              <Input 
                id="units" 
                name="units" 
                type="number" 
                defaultValue={propertyData?.total_units} 
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" 
                required 
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="description" className="text-sm font-semibold text-foreground/90">Description</Label>
              <Textarea 
                id="description" 
                name="description" 
                defaultValue={propertyData?.description} 
                rows={3} 
                className="rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all resize-none" 
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <Label className="text-sm font-semibold text-foreground/90">Property Image (Optional)</Label>
              <div className="rounded-xl border border-border/50 bg-muted/20 p-4">
                <ImageUpload
                  value={imageUrl}
                  onChange={setImageUrl}
                  bucket="property-images"
                  maxSizeMB={5}
                />
              </div>
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-4 border-t border-border/50">
            <Button type="button" variant="outline" onClick={onClose} className="h-11 px-6 rounded-xl font-semibold">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="h-11 px-6 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
              {isSubmitting ? "Saving..." : mode === "add" ? "Add Property" : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
