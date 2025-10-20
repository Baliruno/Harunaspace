import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface ExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propertyId?: string;
  properties?: { id: string; name: string }[];
  onSuccess?: () => void;
}

const EXPENSE_CATEGORIES = [
  { value: "maintenance", label: "Maintenance" },
  { value: "utilities", label: "Utilities (Electricity)" },
  { value: "water", label: "Water" },
  { value: "garbage", label: "Garbage Collection" },
  { value: "repairs", label: "Repairs" },
  { value: "insurance", label: "Insurance" },
  { value: "taxes", label: "Taxes" },
  { value: "other", label: "Other" }
];

export function ExpenseModal({ open, onOpenChange, propertyId, properties = [], onSuccess }: ExpenseModalProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: propertyId || "",
    category: "",
    amount: "",
    description: "",
    expense_date: new Date().toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('expenses')
        .insert([{
          property_id: formData.property_id,
          category: formData.category as any,
          amount: parseFloat(formData.amount),
          description: formData.description,
          expense_date: formData.expense_date,
          end_date: formData.end_date,
          created_by: user.id
        }]);

      if (error) throw error;

      toast.success("Expense recorded successfully");
      onOpenChange(false);
      setFormData({
        property_id: propertyId || "",
        category: "",
        amount: "",
        description: "",
        expense_date: new Date().toISOString().split('T')[0],
        end_date: new Date().toISOString().split('T')[0],
      });
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message || "Failed to record expense");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto custom-scrollbar border-border/50">
        <DialogHeader className="pb-4 border-b border-border/50">
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Record Expense
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 pt-6">
          {!propertyId && properties.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="property" className="text-sm font-semibold text-foreground/90">Property</Label>
              <Select
                value={formData.property_id}
                onValueChange={(value) => setFormData({ ...formData, property_id: value })}
                required
              >
                <SelectTrigger className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background">
                  <SelectValue placeholder="Select property" />
                </SelectTrigger>
                <SelectContent>
                  {properties.map((property) => (
                    <SelectItem key={property.id} value={property.id}>
                      {property.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="category" className="text-sm font-semibold text-foreground/90">Expense Category</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value })}
              required
            >
              <SelectTrigger className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount" className="text-sm font-semibold text-foreground/90">Amount (UGX)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-semibold text-foreground/90">Reason for Expense</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the reason for this expense..."
              className="rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all resize-none"
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expense_date" className="text-sm font-semibold text-foreground/90">Start Date</Label>
              <Input
                id="expense_date"
                type="date"
                value={formData.expense_date}
                onChange={(e) => setFormData({ ...formData, expense_date: e.target.value })}
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end_date" className="text-sm font-semibold text-foreground/90">End Date</Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border/50">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-11 px-6 rounded-xl font-semibold">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="h-11 px-6 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Record Expense
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
