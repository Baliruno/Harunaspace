import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Upload, X, CalendarIcon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface PaymentRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  tenantId: string;
  tenantName: string;
  leaseId?: string;
}

export const PaymentRecordModal = ({ isOpen, onClose, tenantId, tenantName, leaseId }: PaymentRecordModalProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [amount, setAmount] = useState("");
  const [paymentType, setPaymentType] = useState<"rent" | "electricity" | "garbage" | "other">("rent");
  const [otherType, setOtherType] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<"paid" | "pending" | "overdue">("paid");
  const [billingPeriodStart, setBillingPeriodStart] = useState<Date>();
  const [billingPeriodEnd, setBillingPeriodEnd] = useState<Date>();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setReceiptFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid payment amount",
        variant: "destructive",
      });
      return;
    }

    if (paymentType === "other" && !otherType.trim()) {
      toast({
        title: "Specification Required",
        description: "Please specify the payment type",
        variant: "destructive",
      });
      return;
    }

    if (!billingPeriodStart || !billingPeriodEnd) {
      toast({
        title: "Billing Period Required",
        description: "Please select billing period start and end dates",
        variant: "destructive",
      });
      return;
    }

    if (billingPeriodStart > billingPeriodEnd) {
      toast({
        title: "Invalid Date Range",
        description: "Start date must be before end date",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      let receiptUrl = null;

      // Upload receipt if provided
      if (receiptFile) {
        const fileExt = receiptFile.name.split('.').pop();
        const fileName = `${tenantId}/${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('payment-receipts')
          .upload(fileName, receiptFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('payment-receipts')
          .getPublicUrl(fileName);

        receiptUrl = publicUrl;
      }

      // Determine payment description
      const paymentFor = paymentType === "other" ? otherType : paymentType;

      // Ensure we have a lease id (payments.lease_id is NOT NULL)
      let resolvedLeaseId = leaseId || null;
      if (!resolvedLeaseId) {
        const { data: activeLease, error: leaseError } = await supabase
          .from('leases')
          .select('id')
          .eq('tenant_id', tenantId)
          .eq('status', 'active')
          .maybeSingle();
        if (leaseError) throw leaseError;
        if (!activeLease) {
          toast({
            title: "No active lease",
            description: `Could not find an active lease for ${tenantName}.`,
            variant: "destructive",
          });
          setIsSubmitting(false);
          return;
        }
        resolvedLeaseId = activeLease.id as string;
      }

      // Insert payment record
      const { error: insertError } = await supabase
        .from('payments')
        .insert({
          tenant_id: tenantId,
          lease_id: resolvedLeaseId,
          amount: parseFloat(amount),
          payment_method: 'cash',
          status: paymentStatus,
          payment_for_month: paymentFor,
          receipt_url: receiptUrl,
          payment_date: new Date().toISOString(),
          due_date: billingPeriodEnd.toISOString().split('T')[0],
          billing_period_start: billingPeriodStart.toISOString().split('T')[0],
          billing_period_end: billingPeriodEnd.toISOString().split('T')[0],
        });

      if (insertError) throw insertError;

      toast({
        title: "Payment Recorded",
        description: `Payment of UGX ${parseFloat(amount).toLocaleString()} for ${tenantName} has been recorded.`,
      });

      queryClient.invalidateQueries({ queryKey: ['manager-tenants'] });
      onClose();
      
      // Reset form
      setAmount("");
      setPaymentType("rent");
      setOtherType("");
      setReceiptFile(null);
      setPaymentStatus("paid");
      setBillingPeriodStart(undefined);
      setBillingPeriodEnd(undefined);
    } catch (error: any) {
      console.error('Error recording payment:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to record payment",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto custom-scrollbar border-border/50">
        <DialogHeader className="pb-4 border-b border-border/50">
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Record Payment for {tenantName}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-5 pt-6">
          <div className="space-y-2">
            <Label htmlFor="payment-status" className="text-sm font-semibold text-foreground/90">Payment Status</Label>
            <select
              id="payment-status"
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value as any)}
              className="w-full h-11 rounded-xl border border-border/60 bg-muted/30 focus:bg-background px-4 transition-all focus:ring-2 focus:ring-accent/20 outline-none"
            >
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment-type" className="text-sm font-semibold text-foreground/90">Payment Type</Label>
            <select
              id="payment-type"
              value={paymentType}
              onChange={(e) => setPaymentType(e.target.value as any)}
              className="w-full h-11 rounded-xl border border-border/60 bg-muted/30 focus:bg-background px-4 transition-all focus:ring-2 focus:ring-accent/20 outline-none"
            >
              <option value="rent">Rent</option>
              <option value="electricity">Electricity</option>
              <option value="garbage">Garbage</option>
              <option value="other">Other</option>
            </select>
          </div>

          {paymentType === "other" && (
            <div className="space-y-2">
              <Label htmlFor="other-type" className="text-sm font-semibold text-foreground/90">Specify Payment Type</Label>
              <Input
                id="other-type"
                value={otherType}
                onChange={(e) => setOtherType(e.target.value)}
                placeholder="e.g., Water bill, Maintenance fee"
                className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="amount" className="text-sm font-semibold text-foreground/90">Amount (UGX)</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              min="0"
              step="1000"
              className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-foreground/90">Billing Period Start</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full h-11 justify-start text-left font-normal rounded-xl border-border/60 bg-muted/30 hover:bg-background",
                      !billingPeriodStart && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {billingPeriodStart ? format(billingPeriodStart, "PPP") : "Pick start date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={billingPeriodStart}
                    onSelect={setBillingPeriodStart}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-foreground/90">Billing Period End</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full h-11 justify-start text-left font-normal rounded-xl border-border/60 bg-muted/30 hover:bg-background",
                      !billingPeriodEnd && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {billingPeriodEnd ? format(billingPeriodEnd, "PPP") : "Pick end date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={billingPeriodEnd}
                    onSelect={setBillingPeriodEnd}
                    initialFocus
                    disabled={(date) => billingPeriodStart ? date < billingPeriodStart : false}
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="receipt" className="text-sm font-semibold text-foreground/90">Upload Receipt (Optional)</Label>
            <div className="mt-2">
              {receiptFile ? (
                <div className="flex items-center justify-between p-4 border border-border/60 rounded-xl bg-muted/30">
                  <span className="text-sm truncate flex-1">{receiptFile.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setReceiptFile(null)}
                    className="rounded-lg"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <label className="flex items-center justify-center w-full h-24 border-2 border-dashed border-border/60 rounded-xl cursor-pointer hover:bg-muted/50 transition-colors bg-muted/20">
                  <div className="text-center">
                    <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground font-medium">Click to upload</span>
                  </div>
                  <input
                    id="receipt"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-border/50">
            <Button variant="outline" onClick={onClose} className="flex-1 h-11 rounded-xl font-semibold" disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} className="flex-1 h-11 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Recording...
                </>
              ) : (
                "Record Payment"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
