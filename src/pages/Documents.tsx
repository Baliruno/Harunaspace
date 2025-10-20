import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, Eye, Home, CreditCard, Wrench, MessageSquare, ChevronRight } from "lucide-react";
import { useState } from "react";
import { DocumentViewerModal } from "@/components/modals/DocumentViewerModal";
import { downloadDocument } from "@/lib/downloadUtils";
import { useToast } from "@/hooks/use-toast";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";

const Documents = () => {
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<string>("");
  const { toast } = useToast();

  const handleView = (title: string) => {
    setSelectedDocument(title);
    setViewerOpen(true);
  };

  const handleDownload = (title: string) => {
    downloadDocument(`${title}.pdf`);
    toast({
      title: "Download Started",
      description: `${title} is being downloaded.`,
    });
  };

  const navItems: NavItem[] = [
    { icon: <Home className="h-6 w-6" />, label: "Home", path: "/tenant-dashboard" },
    { icon: <CreditCard className="h-6 w-6" />, label: "Payments", path: "/payments" },
    { icon: <Wrench className="h-6 w-6" />, label: "Maintenance", path: "/maintenance" },
    { icon: <MessageSquare className="h-6 w-6" />, label: "Messages", path: "/messages", badge: 2 },
    { icon: <FileText className="h-6 w-6" />, label: "Documents", path: "/documents" },
  ];

  const documents = [
    {
      category: "Lease Agreement",
      items: [
        {
          title: "Rental Agreement - Unit 204",
          description: "12-month lease agreement starting Aug 1, 2024",
          date: "Signed: Jul 28, 2024",
          type: "Contract",
          size: "245 KB",
        },
      ],
    },
    {
      category: "Invoices & Receipts",
      items: [
        {
          title: "Rent Receipt - January 2025",
          description: "Payment confirmation for $1,200",
          date: "Issued: Jan 1, 2025",
          type: "Receipt",
          size: "89 KB",
        },
        {
          title: "Rent Receipt - December 2024",
          description: "Payment confirmation for $1,200",
          date: "Issued: Dec 1, 2024",
          type: "Receipt",
          size: "89 KB",
        },
        {
          title: "Rent Receipt - November 2024",
          description: "Payment confirmation for $1,200",
          date: "Issued: Nov 1, 2024",
          type: "Receipt",
          size: "89 KB",
        },
      ],
    },
    {
      category: "Property Information",
      items: [
        {
          title: "Building Rules & Regulations",
          description: "Resident guidelines and property policies",
          date: "Updated: Dec 15, 2024",
          type: "Policy",
          size: "156 KB",
        },
        {
          title: "Move-In Inspection Report",
          description: "Initial property condition documentation",
          date: "Signed: Jul 30, 2024",
          type: "Report",
          size: "1.2 MB",
        },
        {
          title: "Emergency Contact Information",
          description: "Important contacts and procedures",
          date: "Updated: Jan 1, 2025",
          type: "Info",
          size: "45 KB",
        },
      ],
    },
    {
      category: "Maintenance Records",
      items: [
        {
          title: "AC Maintenance Report",
          description: "Completed service and repairs documentation",
          date: "Completed: Dec 10, 2024",
          type: "Report",
          size: "234 KB",
        },
        {
          title: "Plumbing Repair Invoice",
          description: "Kitchen sink repair work order",
          date: "Completed: Nov 5, 2024",
          type: "Invoice",
          size: "67 KB",
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="glass-header sticky top-0 z-50">
        <div className="container mx-auto px-4 py-5">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary-foreground" />
            <span className="font-bold text-primary-foreground">Documents</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <div className="mb-2">
          <h1 className="text-2xl md:text-3xl font-bold mb-1">My Documents</h1>
          <p className="text-muted-foreground text-sm">All your contracts and receipts</p>
        </div>

        {documents.map((section) => (
          <div key={section.category}>
            <h2 className="section-header">{section.category}</h2>
            <Card>
              <CardContent className="p-0">
                <div className="divide-y divide-border/50">
                  {section.items.map((doc) => (
                    <div key={doc.title} className="list-item-chevron">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="circle-icon !w-11 !h-11 flex-shrink-0">
                          <FileText className="h-5 w-5 text-accent" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm mb-1">{doc.title}</p>
                          <p className="text-xs text-muted-foreground mb-2">{doc.description}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{doc.date}</span>
                            <span>•</span>
                            <span className="stat-pill !px-2 !py-0.5 !text-[10px]">{doc.type}</span>
                            <span>•</span>
                            <span>{doc.size}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-10 w-10 rounded-2xl" 
                          onClick={() => handleView(doc.title)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-10 w-10 rounded-2xl" 
                          onClick={() => handleDownload(doc.title)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
      
      <DocumentViewerModal
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        title={selectedDocument}
      />

      <BottomNav items={navItems} />
    </div>
  );
};

export default Documents;
