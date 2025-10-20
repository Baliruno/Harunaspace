import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, FileSpreadsheet, ListChecks } from "lucide-react";

interface ReportTypeDialogProps {
  open: boolean;
  onClose: () => void;
  onSelect: (type: 'summary' | 'detailed') => void;
  format: 'pdf' | 'excel';
}

export function ReportTypeDialog({ open, onClose, onSelect, format }: ReportTypeDialogProps) {
  const formatLabel = format === 'pdf' ? 'PDF' : 'Excel';
  const FormatIcon = format === 'pdf' ? FileText : FileSpreadsheet;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] p-0 flex flex-col border-border/50 custom-scrollbar">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border/50 shrink-0">
          <DialogTitle className="flex items-center gap-2 text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            <FormatIcon className="h-6 w-6 text-primary" />
            Select Report Type for {formatLabel}
          </DialogTitle>
        </DialogHeader>
        
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-6">
            <Card 
              className="cursor-pointer hover:shadow-lg hover:border-primary transition-all duration-300 group border-border/50 rounded-xl"
              onClick={() => {
                onSelect('summary');
                onClose();
              }}
            >
              <CardHeader className="space-y-3 pb-4">
                <div className="w-14 h-14 rounded-2xl bg-accent/15 flex items-center justify-center group-hover:bg-accent/25 transition-colors">
                  <FileText className="h-7 w-7 text-accent" />
                </div>
                <CardTitle className="text-xl font-bold">Summarised Report</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <CardDescription className="text-sm leading-relaxed">
                  Overview with totals, property summaries, and category breakdowns. Perfect for quick insights and presentations.
                </CardDescription>
                <ul className="space-y-2.5 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5" />
                    <span>Financial summary totals</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5" />
                    <span>Revenue by property</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5" />
                    <span>Expense categories</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5" />
                    <span>Recent transactions</span>
                  </li>
                </ul>
                <Button className="w-full mt-4 h-11 rounded-xl font-semibold" variant="outline">
                  Generate Summarised
                </Button>
              </CardContent>
            </Card>

            <Card 
              className="cursor-pointer hover:shadow-lg hover:border-primary transition-all duration-300 group border-border/50 rounded-xl"
              onClick={() => {
                onSelect('detailed');
                onClose();
              }}
            >
              <CardHeader className="space-y-3 pb-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center group-hover:bg-primary/25 transition-colors">
                  <ListChecks className="h-7 w-7 text-primary" />
                </div>
                <CardTitle className="text-xl font-bold">Detailed Report</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <CardDescription className="text-sm leading-relaxed">
                  Complete transaction-level details for every payment and expense. Ideal for audits and detailed analysis.
                </CardDescription>
                <ul className="space-y-2.5 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5" />
                    <span>Every payment with tenant & unit details</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5" />
                    <span>Every expense with property & creator info</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5" />
                    <span>Complete transaction history</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5" />
                    <span>Organized by property</span>
                  </li>
                </ul>
                <Button className="w-full mt-4 h-11 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
                  Generate Detailed
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
