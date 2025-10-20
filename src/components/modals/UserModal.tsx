import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Checkbox } from "@/components/ui/checkbox";
import { ImageUpload } from "@/components/ui/image-upload";

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "add" | "edit" | "permissions";
  userData?: any;
  onSuccess?: () => void;
}

export const UserModal = ({ isOpen, onClose, mode, userData, onSuccess }: UserModalProps) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [properties, setProperties] = useState<any[]>([]);
  const [selectedProperties, setSelectedProperties] = useState<string[]>([]);
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    if (isOpen) {
      setAvatarUrl(userData?.avatar_url || "");
      if (mode === "permissions") {
        fetchProperties();
        fetchUserProperties();
      } else if (mode === "add") {
        fetchProperties();
        setSelectedProperties([]);
      }
    }
  }, [isOpen, mode, userData]);

  const fetchProperties = async () => {
    const { data } = await supabase.from('properties').select('id, name').order('name');
    setProperties(data || []);
  };

  const fetchUserProperties = async () => {
    if (!userData?.id) return;
    const { data } = await supabase
      .from('property_managers')
      .select('property_id')
      .eq('manager_id', userData.id);
    setSelectedProperties((data || []).map(p => p.property_id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formData = new FormData(e.target as HTMLFormElement);
      
      if (mode === "add") {
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;
        const fullName = formData.get("name") as string;
        const phone = formData.get("phone") as string;

        // Call edge function to create user
        const { data, error } = await supabase.functions.invoke('create-user', {
          body: {
            email,
            password,
            fullName,
            phone,
            role: 'manager',
            propertyIds: selectedProperties,
          },
        });

        if (error) throw error;
        if (data?.error) throw new Error(data.error);

        toast({
          title: "Manager Added",
          description: "New manager has been created successfully.",
        });
      } else if (mode === "edit") {
        const fullName = formData.get("name") as string;
        const phone = formData.get("phone") as string;

        const { error } = await supabase
          .from('profiles')
          .update({ full_name: fullName, phone, avatar_url: avatarUrl || null })
          .eq('id', userData.id);

        if (error) throw error;

        toast({
          title: "User Updated",
          description: "User information has been updated.",
        });
      } else if (mode === "permissions") {
        // Delete existing property assignments
        await supabase
          .from('property_managers')
          .delete()
          .eq('manager_id', userData.id);

        // Add new assignments
        if (selectedProperties.length > 0) {
          const { error } = await supabase
            .from('property_managers')
            .insert(selectedProperties.map(propId => ({
              manager_id: userData.id,
              property_id: propId
            })));

          if (error) throw error;
        }

        toast({
          title: "Permissions Updated",
          description: "User permissions have been updated.",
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

  const renderPermissionsForm = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Property Access</Label>
        <div className="space-y-2">
          {properties.map(property => (
            <label key={property.id} className="flex items-center gap-2">
              <Checkbox 
                checked={selectedProperties.includes(property.id)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setSelectedProperties([...selectedProperties, property.id]);
                  } else {
                    setSelectedProperties(selectedProperties.filter(p => p !== property.id));
                  }
                }}
              />
              <span className="text-sm">{property.name}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar border-border/50">
        <DialogHeader className="pb-4 border-b border-border/50">
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {mode === "add" ? "Add New Manager" : mode === "edit" ? "Edit User" : "Manage Permissions"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-6">
          {mode === "permissions" ? (
            <div className="space-y-4">
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-foreground/90">Property Access</Label>
                <div className="rounded-xl border border-border/50 bg-muted/20 p-4 space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
                  {properties.map(property => (
                    <label key={property.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-all">
                      <Checkbox 
                        checked={selectedProperties.includes(property.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedProperties([...selectedProperties, property.id]);
                          } else {
                            setSelectedProperties(selectedProperties.filter(p => p !== property.id));
                          }
                        }}
                        className="border-border/60"
                      />
                      <span className="text-sm font-medium">{property.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-semibold text-foreground/90">Full Name</Label>
                  <Input 
                    id="name" 
                    name="name" 
                    defaultValue={userData?.full_name} 
                    className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold text-foreground/90">Email</Label>
                  <Input 
                    id="email" 
                    name="email" 
                    type="email" 
                    defaultValue={userData?.email} 
                    className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" 
                    required 
                    disabled={mode === "edit"} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-semibold text-foreground/90">Phone</Label>
                  <Input 
                    id="phone" 
                    name="phone" 
                    type="tel" 
                    defaultValue={userData?.phone} 
                    className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" 
                  />
                </div>
                {mode === "add" && (
                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="password" className="text-sm font-semibold text-foreground/90">Password</Label>
                    <Input 
                      id="password" 
                      name="password" 
                      type="password" 
                      placeholder="Minimum 8 characters" 
                      minLength={8} 
                      className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" 
                      required 
                    />
                  </div>
                )}
                <div className="md:col-span-2 space-y-2">
                  <Label className="text-sm font-semibold text-foreground/90">Profile Avatar (Optional)</Label>
                  <div className="rounded-xl border border-border/50 bg-muted/20 p-4">
                    <ImageUpload
                      value={avatarUrl}
                      onChange={setAvatarUrl}
                      bucket="user-avatars"
                      folder={userData?.id || undefined}
                      maxSizeMB={2}
                    />
                  </div>
                </div>
              </div>
              
              {mode === "add" && (
                <div className="space-y-3">
                  <Label className="text-sm font-semibold text-foreground/90">Assign Properties</Label>
                  <div className="rounded-xl border border-border/50 bg-muted/20 p-4 max-h-48 overflow-y-auto custom-scrollbar space-y-2">
                    {properties.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">No properties available</p>
                    ) : (
                      properties.map(property => (
                        <label key={property.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-all">
                          <Checkbox 
                            checked={selectedProperties.includes(property.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedProperties([...selectedProperties, property.id]);
                              } else {
                                setSelectedProperties(selectedProperties.filter(p => p !== property.id));
                              }
                            }}
                            className="border-border/60"
                          />
                          <span className="text-sm font-medium">{property.name}</span>
                        </label>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="flex gap-3 justify-end pt-4 border-t border-border/50">
            <Button type="button" variant="outline" onClick={onClose} className="h-11 px-6 rounded-xl font-semibold">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="h-11 px-6 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
              {isSubmitting ? "Saving..." : mode === "add" ? "Add Manager" : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
