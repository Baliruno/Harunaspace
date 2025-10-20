import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  paymentType: "mobile-money" | "card" | "bank-transfer";
  amount: string;
}

export const PaymentModal = ({ isOpen, onClose, paymentType, amount }: PaymentModalProps) => {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = async () => {
    setIsProcessing(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsProcessing(false);
    toast({
      title: "Payment Successful",
      description: `Your rent payment of ${amount} has been processed.`,
    });
    onClose();
  };

  const renderPaymentForm = () => {
    switch (paymentType) {
      case "mobile-money":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="provider" className="text-sm font-semibold text-foreground/90">Provider</Label>
              <select id="provider" className="w-full h-11 rounded-xl border border-border/60 bg-muted/30 focus:bg-background px-4 transition-all focus:ring-2 focus:ring-accent/20 outline-none">
                <option>M-Pesa</option>
                <option>MTN Mobile Money</option>
                <option>Airtel Money</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-semibold text-foreground/90">Phone Number</Label>
              <Input id="phone" type="tel" placeholder="Enter phone number" className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" />
            </div>
          </div>
        );
      case "card":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="card-number" className="text-sm font-semibold text-foreground/90">Card Number</Label>
              <Input id="card-number" placeholder="1234 5678 9012 3456" className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiry" className="text-sm font-semibold text-foreground/90">Expiry Date</Label>
                <Input id="expiry" placeholder="MM/YY" className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv" className="text-sm font-semibold text-foreground/90">CVV</Label>
                <Input id="cvv" type="password" placeholder="123" className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-semibold text-foreground/90">Cardholder Name</Label>
              <Input id="name" placeholder="John Doe" className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" />
            </div>
          </div>
        );
      case "bank-transfer":
        return (
          <div className="space-y-4">
            <div className="p-5 border border-border/60 rounded-xl bg-muted/30">
              <h4 className="font-bold text-base mb-3 text-foreground">Bank Details</h4>
              <div className="space-y-2 text-sm">
                <p className="flex justify-between"><span className="text-muted-foreground">Bank:</span> <strong>Haruna Bank</strong></p>
                <p className="flex justify-between"><span className="text-muted-foreground">Account Name:</span> <strong>Haruna Enterprises</strong></p>
                <p className="flex justify-between"><span className="text-muted-foreground">Account Number:</span> <strong>1234567890</strong></p>
                <p className="flex justify-between"><span className="text-muted-foreground">Reference:</span> <strong className="text-xs">RENT-{new Date().getTime()}</strong></p>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reference" className="text-sm font-semibold text-foreground/90">Transaction Reference (Optional)</Label>
              <Input id="reference" placeholder="Enter reference number" className="h-11 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all" />
            </div>
          </div>
        );
    }
  };

  const getTitle = () => {
    switch (paymentType) {
      case "mobile-money": return "Mobile Money Payment";
      case "card": return "Card Payment";
      case "bank-transfer": return "Bank Transfer";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto custom-scrollbar border-border/50">
        <DialogHeader className="pb-4 border-b border-border/50">
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {getTitle()}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-5 pt-6">
          <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Amount to Pay</p>
            <p className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">{amount}</p>
          </div>
          <div className="space-y-4">
            {renderPaymentForm()}
          </div>
          <div className="flex gap-3 pt-4 border-t border-border/50">
            <Button variant="outline" onClick={onClose} className="flex-1 h-11 rounded-xl font-semibold">
              Cancel
            </Button>
            <Button onClick={handlePayment} disabled={isProcessing} className="flex-1 h-11 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
              {isProcessing ? "Processing..." : "Pay Now"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
