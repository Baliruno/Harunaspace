import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Plus, Wrench, Upload, Home, CreditCard, MessageSquare, FileText, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";

const Maintenance = () => {
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 1500));

    toast({
      title: "Request Submitted",
      description: "Your maintenance request has been submitted successfully.",
    });

    setIsSubmitting(false);
    setShowForm(false);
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
      <header className="glass-header sticky top-0 z-50">
        <div className="container mx-auto px-4 py-5">
          <div className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-primary-foreground" />
            <span className="font-bold text-primary-foreground">Maintenance</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">Maintenance Requests</h1>
            <p className="text-muted-foreground text-sm">2 active requests</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)} className="rounded-2xl" size="lg">
            <Plus className="h-5 w-5 mr-2" />
            New
          </Button>
        </div>

        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Submit Maintenance Request</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div>
                  <Label htmlFor="issue">Issue Title</Label>
                  <Input id="issue" placeholder="e.g., Leaking faucet in bathroom" />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Please describe the issue in detail..."
                    rows={4}
                  />
                </div>
                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <select id="priority" className="w-full h-10 rounded-md border border-input bg-background px-3">
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Emergency</option>
                  </select>
                </div>
                <div>
                  <Label>Attachments</Label>
                  <div className="border-2 border-dashed rounded-lg p-8 text-center">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Upload photos or videos</p>
                    <Button variant="outline" className="mt-2">Choose Files</Button>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                  <Button type="submit" className="flex-1" disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Submit Request"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="sm:w-auto" disabled={isSubmitting}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Active Requests */}
        <div className="space-y-4 mb-8">
          <h2 className="text-xl font-semibold">Active Requests</h2>
          <MaintenanceCard
            title="Plumbing - Leaking Kitchen Sink"
            description="Water is dripping from under the sink, might need pipe replacement"
            status="in-progress"
            priority="medium"
            date="2 days ago"
            technician="John Smith"
          />
          <MaintenanceCard
            title="Electrical - Bedroom Light Fixture"
            description="Light fixture not working, bulb replacement didn't help"
            status="pending"
            priority="low"
            date="3 days ago"
          />
        </div>

        {/* Completed Requests */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Completed Requests</h2>
          <MaintenanceCard
            title="AC Not Cooling"
            description="Air conditioner running but not cooling properly"
            status="completed"
            priority="high"
            date="1 week ago"
            technician="Mike Johnson"
            completedDate="5 days ago"
          />
          <MaintenanceCard
            title="Bathroom Door Lock"
            description="Lock mechanism stuck, door won't close properly"
            status="completed"
            priority="medium"
            date="2 weeks ago"
            technician="Sarah Williams"
            completedDate="10 days ago"
          />
        </div>
      </div>

      <BottomNav items={navItems} />
    </div>
  );
};

const MaintenanceCard = ({ title, description, status, priority, date, technician, completedDate }: {
  title: string;
  description: string;
  status: string;
  priority: string;
  date: string;
  technician?: string;
  completedDate?: string;
}) => {
  const statusColors = {
    pending: "bg-yellow-100 text-yellow-800",
    "in-progress": "bg-blue-100 text-blue-800",
    completed: "bg-green-100 text-green-800",
  };

  const priorityColors = {
    low: "border-l-blue-500",
    medium: "border-l-orange-500",
    high: "border-l-red-500",
    emergency: "border-l-red-700",
  };

  return (
    <Card className={`border-l-4 ${priorityColors[priority as keyof typeof priorityColors]}`}>
      <CardContent className="p-4 md:p-6">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Wrench className="h-4 w-4 md:h-5 md:w-5 text-primary flex-shrink-0" />
              <h3 className="font-semibold text-base md:text-lg">{title}</h3>
            </div>
            <p className="text-sm md:text-base text-muted-foreground mb-3">{description}</p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs md:text-sm">
              <span className="text-muted-foreground">Submitted {date}</span>
              {technician && <><span className="hidden sm:inline text-muted-foreground">•</span><span className="text-muted-foreground">Assigned to {technician}</span></>}
              {completedDate && <><span className="hidden sm:inline text-muted-foreground">•</span><span className="text-muted-foreground">Completed {completedDate}</span></>}
            </div>
          </div>
          <div className="flex sm:flex-col items-start gap-2">
            <Badge className={statusColors[status as keyof typeof statusColors]}>
              {status.replace("-", " ")}
            </Badge>
            <Badge variant="outline" className="capitalize">{priority}</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default Maintenance;
