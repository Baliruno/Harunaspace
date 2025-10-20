import { useState } from "react";
import { Home, Receipt, Building2, MessageSquare, User, Users, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BottomNav } from "@/components/ui/bottom-nav";
import { ExpenseModal } from "@/components/modals/ExpenseModal";
import { useManagerExpenses } from "@/hooks/useManagerExpenses";
import { useManagerProperties } from "@/hooks/useManagerProperties";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ManagerSidebar } from "@/components/ManagerSidebar";
import { AdminSidebar } from "@/components/AdminSidebar";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import logo from "@/assets/logo.png";
import { useUserRoleFromDB } from "@/hooks/useUserRoleFromDB";

const EXPENSE_CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "maintenance", label: "Maintenance" },
  { value: "utilities", label: "Utilities (Electricity)" },
  { value: "water", label: "Water" },
  { value: "garbage", label: "Garbage Collection" },
  { value: "repairs", label: "Repairs" },
  { value: "insurance", label: "Insurance" },
  { value: "taxes", label: "Taxes" },
  { value: "other", label: "Other" }
];

export default function ManagerExpenses() {
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  
  const { data: expenses = [], isLoading, refetch } = useManagerExpenses();
  const { properties = [] } = useManagerProperties();
  const { role } = useUserRoleFromDB();

  const filteredExpenses = expenses.filter(expense => {
    const propertyMatch = selectedProperty === "all" || expense.property_id === selectedProperty;
    const categoryMatch = selectedCategory === "all" || expense.category === selectedCategory;
    return propertyMatch && categoryMatch;
  });

  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const navItems = role === "admin" ? [
    { icon: <Home className="h-5 w-5" />, label: "Home", path: "/admin-dashboard" },
    { icon: <BarChart3 className="h-5 w-5" />, label: "Reports", path: "/financial-reports" },
    { icon: <Building2 className="h-5 w-5" />, label: "Properties", path: "/property-overview" },
    { icon: <Users className="h-5 w-5" />, label: "Users", path: "/user-management" },
    { icon: <Users className="h-5 w-5" />, label: "Tenants", path: "/tenants" },
    { icon: <Receipt className="h-5 w-5" />, label: "Expenses", path: "/manager-expenses" },
  ] : [
    { icon: <Home className="h-5 w-5" />, label: "Home", path: "/manager-dashboard" },
    { icon: <Users className="h-5 w-5" />, label: "Tenants", path: "/tenants" },
    { icon: <Receipt className="h-5 w-5" />, label: "Expenses", path: "/manager-expenses" },
    { icon: <Building2 className="h-5 w-5" />, label: "Properties", path: "/properties" },
    { icon: <MessageSquare className="h-5 w-5" />, label: "Messages", path: "/messages" },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <div className="hidden md:block">
          {role === "admin" ? <AdminSidebar /> : <ManagerSidebar />}
        </div>

        <div className="flex-1 flex flex-col pb-20 md:pb-0">
          <header className="glass-header sticky top-0 z-50">
            <div className="container mx-auto px-4 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={logo} alt="Hanspace Logo" className="h-10 w-10 rounded-2xl" />
                  <div className="flex flex-col">
                    <span className="text-lg font-bold tracking-tight text-primary-foreground">Hanspace</span>
                    <span className="text-xs text-primary-foreground/70 hidden sm:inline font-medium">Expenses</span>
                  </div>
                </div>
                <ProfileDropdown />
              </div>
            </div>
          </header>

          <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Stats Card */}
        <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-0 shadow-xl">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-primary-foreground/80 text-sm">Total Expenses</p>
                <p className="text-3xl font-bold mt-1">
                  UGX {totalExpenses.toLocaleString()}
                </p>
                <p className="text-primary-foreground/70 text-sm mt-1">
                  {filteredExpenses.length} expense{filteredExpenses.length !== 1 ? 's' : ''}
                </p>
              </div>
              <Receipt className="h-16 w-16 text-primary-foreground/30" />
            </div>
          </CardContent>
        </Card>

        {/* Filters and Add Button */}
        <div className="flex flex-col md:flex-row gap-4">
          <Select value={selectedProperty} onValueChange={setSelectedProperty}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Filter by property" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Properties</SelectItem>
              {properties.map((property) => (
                <SelectItem key={property.id} value={property.id}>
                  {property.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              {EXPENSE_CATEGORIES.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button onClick={() => setExpenseModalOpen(true)} className="md:w-auto">
            <Receipt className="h-4 w-4 mr-2" />
            Record Expense
          </Button>
        </div>

        {/* Expenses List */}
        <Card>
          <CardHeader>
            <CardTitle>Expense Records</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading expenses...</div>
            ) : filteredExpenses.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No expenses found</div>
            ) : (
              <div className="space-y-4">
                {filteredExpenses.map((expense) => (
                  <div
                    key={expense.id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start gap-3">
                        <Receipt className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold">{expense.property_name}</p>
                            <Badge variant="outline" className="capitalize">
                              {expense.category}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {expense.description}
                          </p>
                          <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                            <span>Start: {format(new Date(expense.expense_date), 'MMM dd, yyyy')}</span>
                            {expense.end_date && (
                              <span>End: {format(new Date(expense.end_date), 'MMM dd, yyyy')}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 md:mt-0 md:ml-4 md:text-right">
                      <p className="text-lg font-bold text-primary">
                        UGX {expense.amount.toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(expense.created_at), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
          </div>

          <BottomNav items={navItems} />
        </div>
      </div>

      <ExpenseModal
        open={expenseModalOpen}
        onOpenChange={setExpenseModalOpen}
        properties={properties}
        onSuccess={refetch}
      />
    </SidebarProvider>
  );
}
