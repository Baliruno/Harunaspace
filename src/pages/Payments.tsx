import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CreditCard, Smartphone, Building, Download, Home, Wrench, MessageSquare, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { PaymentModal } from "@/components/modals/PaymentModal";
import { downloadReceipt } from "@/lib/downloadUtils";
import { useToast } from "@/hooks/use-toast";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";

const Payments = () => {
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedPaymentType, setSelectedPaymentType] = useState<"mobile-money" | "card" | "bank-transfer">("mobile-money");
  const { toast } = useToast();

  const handlePaymentClick = (type: "mobile-money" | "card" | "bank-transfer") => {
    setSelectedPaymentType(type);
    setPaymentModalOpen(true);
  };

  const handleDownloadReceipt = (month: string, amount: string) => {
    downloadReceipt(month, amount);
    toast({
      title: "Receipt Downloaded",
      description: `Receipt for ${month} has been downloaded.`,
    });
  };

  const navItems: NavItem[] = [
    { icon: <Home className="h-6 w-6" />, label: "Home", path: "/tenant-dashboard" },
    { icon: <CreditCard className="h-6 w-6" />, label: "Payments", path: "/payments" },
    { icon: <Wrench className="h-6 w-6" />, label: "Maintenance", path: "/maintenance" },
    { icon: <MessageSquare className="h-6 w-6" />, label: "Messages", path: "/messages", badge: 2 },
    { icon: <FileText className="h-6 w-6" />, label: "Documents", path: "/documents" },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="bg-primary text-primary-foreground shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            <span className="font-semibold">Payments</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Rent Payments</h1>

        {/* Current Rent Status */}
        <Card className="mb-8 border-l-4 border-l-green-500">
          <CardHeader>
            <CardTitle>Current Rent Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Monthly Rent</p>
                <p className="text-2xl font-bold">$1,200</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Status</p>
                <Badge className="bg-green-100 text-green-800">Paid - Jan 2025</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Next Payment Due</p>
                <p className="text-xl font-semibold">Feb 1, 2025</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <Smartphone className="h-12 w-12 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Mobile Money</h3>
              <p className="text-sm text-muted-foreground mb-4">Pay via M-Pesa, MTN, or Airtel Money</p>
              <Button className="w-full" onClick={() => handlePaymentClick("mobile-money")}>Pay with Mobile Money</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <CreditCard className="h-12 w-12 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Card Payment</h3>
              <p className="text-sm text-muted-foreground mb-4">Pay with Credit or Debit Card</p>
              <Button className="w-full" onClick={() => handlePaymentClick("card")}>Pay with Card</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <Building className="h-12 w-12 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Bank Transfer</h3>
              <p className="text-sm text-muted-foreground mb-4">Direct bank transfer payment</p>
              <Button className="w-full" onClick={() => handlePaymentClick("bank-transfer")}>Bank Transfer</Button>
            </CardContent>
          </Card>
        </div>

        {/* Payment History */}
        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <PaymentHistoryItem
                month="January 2025"
                amount="$1,200"
                date="Jan 1, 2025"
                method="Mobile Money"
                status="paid"
                onDownload={handleDownloadReceipt}
              />
              <PaymentHistoryItem
                month="December 2024"
                amount="$1,200"
                date="Dec 1, 2024"
                method="Card Payment"
                status="paid"
                onDownload={handleDownloadReceipt}
              />
              <PaymentHistoryItem
                month="November 2024"
                amount="$1,200"
                date="Nov 1, 2024"
                method="Bank Transfer"
                status="paid"
                onDownload={handleDownloadReceipt}
              />
              <PaymentHistoryItem
                month="October 2024"
                amount="$1,200"
                date="Oct 2, 2024"
                method="Mobile Money"
                status="paid"
                onDownload={handleDownloadReceipt}
              />
            </div>
          </CardContent>
        </Card>
      </div>
      
      <PaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        paymentType={selectedPaymentType}
        amount="$1,200"
      />

      <BottomNav items={navItems} />
    </div>
  );
};

const PaymentHistoryItem = ({ month, amount, date, method, status, onDownload }: {
  month: string;
  amount: string;
  date: string;
  method: string;
  status: string;
  onDownload?: (month: string, amount: string) => void;
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 border rounded-lg">
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-sm md:text-base">{month}</h4>
        <p className="text-xs md:text-sm text-muted-foreground">{method} • {date}</p>
      </div>
      <div className="flex items-center gap-3 md:gap-4 w-full sm:w-auto">
        <div className="flex-1 sm:flex-initial text-left sm:text-right">
          <p className="font-bold text-base md:text-lg">{amount}</p>
          <Badge className="bg-green-100 text-green-800 text-xs">{status}</Badge>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-9 w-9 flex-shrink-0"
          onClick={() => onDownload?.(month, amount)}
        >
          <Download className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default Payments;
