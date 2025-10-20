import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface MaintenanceActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  action: "assign" | "update" | "details";
  requestData?: any;
}

export const MaintenanceActionModal = ({ isOpen, onClose, action, requestData }: MaintenanceActionModalProps) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: "Success",
      description: action === "assign" ? "Technician assigned" : "Status updated",
    });
    
    setIsSubmitting(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto custom-scrollbar border-border/50">
        <DialogHeader className="pb-4 border-b border-border/50">
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {action === "assign" ? "Assign Technician" : action === "update" ? "Update Status" : "Request Details"}
          </DialogTitle>
        </DialogHeader>
        {action === "details" ? (
          <div className="space-y-4 pt-6">
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-muted/30 border border-border/50">
                <p className="text-sm font-semibold text-muted-foreground mb-1">Title</p>
                <p className="text-base font-medium">{requestData?.title}</p>
              </div>
              <div className="p-4 rounded-xl bg-muted/30 border border-border/50">
                <p className="text-sm font-semibold text-muted-foreground mb-1">Description</p>
                <p className="text-base">{requestData?.description}</p>
              </div>
              <div className="p-4 rounded-xl bg-muted/30 border border-border/50">
                <p className="text-sm font-semibold text-muted-foreground mb-1">Priority</p>
                <p className="text-base font-medium">{requestData?.priority}</p>
              </div>
            </div>
            <Button variant="outline" onClick={onClose} className="w-full h-11 rounded-xl font-semibold mt-4">Close</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 pt-6">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-foreground/90">
                {action === "assign" ? "Select Technician" : "Update Status"}
              </Label>
              <select className="w-full h-11 rounded-xl border border-border/60 bg-muted/30 focus:bg-background px-4 transition-all focus:ring-2 focus:ring-accent/20 outline-none">
                {action === "assign" ? (
                  <>
                    <option>John Smith</option>
                    <option>Mike Johnson</option>
                    <option>Sarah Williams</option>
                  </>
                ) : (
                  <>
                    <option>In Progress</option>
                    <option>Completed</option>
                    <option>On Hold</option>
                  </>
                )}
              </select>
            </div>
            <div className="flex gap-3 pt-4 border-t border-border/50">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1 h-11 rounded-xl font-semibold">Cancel</Button>
              <Button type="submit" disabled={isSubmitting} className="flex-1 h-11 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
                {isSubmitting ? "Saving..." : "Confirm"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
