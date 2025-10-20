import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Search, Mail, Phone, Building2, Shield, Home, BarChart3, Users, MessageSquare, Trash2, MoreVertical, Receipt } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useMemo } from "react";
import { UserModal } from "@/components/modals/UserModal";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";
import { useUsers } from "@/hooks/useUsers";
import managerMale from "@/assets/manager-male.jpg";
import managerFemale from "@/assets/manager-female.jpeg";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/AdminSidebar";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import logo from "@/assets/logo.png";

const UserManagement = () => {
  const { users, loading, refetch } = useUsers();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit" | "permissions">("add");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const handleAddUser = () => {
    setModalMode("add");
    setSelectedUser(null);
    setModalOpen(true);
  };

  const handleEdit = (user: any) => {
    setModalMode("edit");
    setSelectedUser(user);
    setModalOpen(true);
  };

  const handlePermissions = (user: any) => {
    setModalMode("permissions");
    setSelectedUser(user);
    setModalOpen(true);
  };

  const handleDeleteClick = (user: any) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;

    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke('delete-user', {
        body: {
          user_id: userToDelete.id,
          user_type: userToDelete.role
        }
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: userToDelete.role === 'manager' 
          ? "Manager deleted successfully. Properties are now unassigned."
          : "User deleted successfully.",
      });

      refetch();
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    } catch (error: any) {
      console.error('Error deleting user:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete user. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  // Group users by role
  const adminUsers = useMemo(() => users.filter(u => u.role === 'admin'), [users]);
  const managerUsers = useMemo(() => users.filter(u => u.role === 'manager'), [users]);
  const supportUsers = useMemo(() => users.filter(u => u.role === 'support_staff'), [users]);

  // Filter users based on search and role
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = searchQuery === "" || 
        u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRole = roleFilter === "All Roles" ||
        (roleFilter === "Administrator" && u.role === "admin") ||
        (roleFilter === "Manager" && u.role === "manager") ||
        (roleFilter === "Support Staff" && u.role === "support_staff");
      
      return matchesSearch && matchesRole;
    });
  }, [users, searchQuery, roleFilter]);

  const filteredAdmins = useMemo(() => filteredUsers.filter(u => u.role === 'admin'), [filteredUsers]);
  const filteredManagers = useMemo(() => filteredUsers.filter(u => u.role === 'manager'), [filteredUsers]);
  const filteredSupport = useMemo(() => filteredUsers.filter(u => u.role === 'support_staff'), [filteredUsers]);

  const navItems: NavItem[] = [
    { icon: <Home className="h-6 w-6" />, label: "Home", path: "/admin-dashboard" },
    { icon: <BarChart3 className="h-6 w-6" />, label: "Reports", path: "/financial-reports" },
    { icon: <Building2 className="h-6 w-6" />, label: "Properties", path: "/property-overview" },
    { icon: <Users className="h-6 w-6" />, label: "Users", path: "/user-management" },
    { icon: <Users className="h-6 w-6" />, label: "Tenants", path: "/tenants" },
    { icon: <Receipt className="h-6 w-6" />, label: "Expenses", path: "/manager-expenses" },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <div className="hidden md:block">
          <AdminSidebar />
        </div>

        <div className="flex-1 flex flex-col pb-20 md:pb-0">
          <header className="glass-header sticky top-0 z-50">
            <div className="container mx-auto px-4 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SidebarTrigger className="md:hidden" />
                  <img src={logo} alt="Hanspace Logo" className="h-10 w-10 rounded-2xl" />
                  <div className="flex flex-col">
                    <span className="text-lg font-bold tracking-tight text-primary-foreground">Hanspace</span>
                    <span className="text-xs text-primary-foreground/70 hidden sm:inline font-medium">User Management</span>
                  </div>
                </div>
                <ProfileDropdown />
              </div>
            </div>
          </header>

          <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">User Management</h1>
          <Button className="w-full sm:w-auto" onClick={handleAddUser}>
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>

        {/* Summary Stats - Enhanced */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
          <Card className="border-0" style={{ background: 'var(--gradient-card)' }}>
            <CardContent className="p-6">
              <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, hsl(165 45% 14% / 0.15), hsl(165 50% 18% / 0.25))' }}>
                <Users className="h-6 w-6 text-primary" />
              </div>
              <p className="text-4xl font-bold mb-2">{loading ? "..." : users.length}</p>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Total Users</p>
            </CardContent>
          </Card>
          <Card className="border-0" style={{ background: 'linear-gradient(135deg, hsl(0 84% 60% / 0.9) 0%, hsl(0 70% 50% / 0.95) 100%)' }}>
            <CardContent className="p-6 text-white">
              <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center bg-white/20">
                <Shield className="h-6 w-6" />
              </div>
              <p className="text-4xl font-bold mb-2">{loading ? "..." : adminUsers.length}</p>
              <p className="text-xs text-white/70 font-semibold uppercase tracking-wider">Administrators</p>
            </CardContent>
          </Card>
          <Card className="border-0" style={{ background: 'linear-gradient(135deg, hsl(220 70% 55% / 0.9) 0%, hsl(220 70% 65% / 0.95) 100%)' }}>
            <CardContent className="p-6 text-white">
              <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center bg-white/20">
                <Building2 className="h-6 w-6" />
              </div>
              <p className="text-4xl font-bold mb-2">{loading ? "..." : managerUsers.length}</p>
              <p className="text-xs text-white/70 font-semibold uppercase tracking-wider">Managers</p>
            </CardContent>
          </Card>
          <Card className="border-0" style={{ background: 'var(--gradient-lime)' }}>
            <CardContent className="p-6">
              <div className="h-12 w-12 rounded-2xl mb-4 flex items-center justify-center bg-white/20">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <p className="text-4xl font-bold mb-2 text-primary">{loading ? "..." : supportUsers.length}</p>
              <p className="text-xs text-primary/70 font-semibold uppercase tracking-wider">Support Staff</p>
            </CardContent>
          </Card>
        </div>

        {/* Search & Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-3 md:gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by name, email, or role..." 
                  className="pl-10 text-sm" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select 
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option>All Roles</option>
                <option>Administrator</option>
                <option>Manager</option>
                <option>Support Staff</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Administrators */}
        {filteredAdmins.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Administrators</h2>
            <div className="space-y-4">
              {filteredAdmins.map(user => (
                <UserCard
                  key={user.id}
                  name={user.full_name}
                  email={user.email}
                  phone={user.phone || "N/A"}
                  role="Administrator"
                  permissions="Full Access"
                  status="active"
                  joinDate="N/A"
                  userData={user}
                  onEdit={handleEdit}
                  onPermissions={handlePermissions}
                />
              ))}
            </div>
          </div>
        )}

        {/* Property Managers */}
        {filteredManagers.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Property Managers</h2>
            <div className="space-y-4">
              {filteredManagers.map(user => (
                <UserCard
                  key={user.id}
                  name={user.full_name}
                  email={user.email}
                  phone={user.phone || "N/A"}
                  role="Manager"
                  permissions={user.properties?.join(", ") || "No properties assigned"}
                  status="active"
                  joinDate="N/A"
                  userData={user}
                  onEdit={handleEdit}
                  onPermissions={handlePermissions}
                  onDelete={handleDeleteClick}
                />
              ))}
            </div>
          </div>
        )}

        {/* Support Staff */}
        {filteredSupport.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Support Staff</h2>
            <div className="space-y-4">
              {filteredSupport.map(user => (
                <UserCard
                  key={user.id}
                  name={user.full_name}
                  email={user.email}
                  phone={user.phone || "N/A"}
                  role="Support Staff"
                  permissions="Support Access"
                  status="active"
                  joinDate="N/A"
                  userData={user}
                  onEdit={handleEdit}
                  onPermissions={handlePermissions}
                />
              ))}
            </div>
          </div>
        )}

        {!loading && filteredUsers.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              No users found matching your criteria.
            </CardContent>
          </Card>
        )}
          </div>
          
          <UserModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            mode={modalMode}
            userData={selectedUser}
            onSuccess={refetch}
          />

          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete {userToDelete?.role === 'manager' ? 'Manager' : 'User'}?</AlertDialogTitle>
                <AlertDialogDescription>
                  {userToDelete?.role === 'manager' ? (
                    <>
                      Are you sure you want to delete <strong>{userToDelete?.full_name}</strong>? 
                      Their assigned properties will become unassigned and can be reassigned to other managers.
                      {userToDelete?.properties && userToDelete.properties.length > 0 && (
                        <div className="mt-3 p-3 bg-muted rounded-md">
                          <p className="font-semibold text-sm mb-2">Currently managing:</p>
                          <ul className="list-disc list-inside text-sm">
                            {userToDelete.properties.map((prop: string, idx: number) => (
                              <li key={idx}>{prop}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      Are you sure you want to delete <strong>{userToDelete?.full_name}</strong>? This action cannot be undone.
                    </>
                  )}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteConfirm}
                  disabled={deleting}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleting ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <BottomNav items={navItems} />
        </div>
      </div>
    </SidebarProvider>
  );
};

const UserCard = ({ name, email, phone, role, permissions, status, joinDate, gender, userData, onEdit, onPermissions, onDelete }: {
  name: string;
  email: string;
  phone: string;
  role: string;
  permissions: string;
  status: string;
  joinDate: string;
  gender?: "male" | "female";
  userData: any;
  onEdit?: (user: any) => void;
  onPermissions?: (user: any) => void;
  onDelete?: (user: any) => void;
}) => {
  const roleColors = {
    Administrator: "text-white",
    Manager: "text-white",
    "Support Staff": "text-primary",
  };
  
  const roleBackgrounds = {
    Administrator: "linear-gradient(135deg, hsl(0 84% 60%) 0%, hsl(0 70% 50%) 100%)",
    Manager: "linear-gradient(135deg, hsl(220 70% 55%) 0%, hsl(220 70% 65%) 100%)",
    "Support Staff": "var(--gradient-lime)",
  };

  const userAvatar = gender === "male" ? managerMale : gender === "female" ? managerFemale : null;

  return (
    <Card className="hover:shadow-lg transition-all border-0 touch-feedback" style={{ background: 'var(--gradient-card)' }}>
      <CardContent className="p-5 md:p-6">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-4">
          <div className="flex gap-4 flex-1 w-full">
            {userAvatar ? (
              <img 
                src={userAvatar} 
                alt={name}
                className="h-14 w-14 md:h-16 md:w-16 rounded-2xl object-cover flex-shrink-0 border-2 border-border/50"
              />
            ) : (
              <div className="h-14 w-14 md:h-16 md:w-16 rounded-2xl flex items-center justify-center text-lg md:text-xl font-bold flex-shrink-0" style={{ background: roleBackgrounds[role as keyof typeof roleBackgrounds] }}>
                <span className={roleColors[role as keyof typeof roleColors]}>
                  {name.split(" ").map(n => n[0]).join("")}
                </span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <h3 className="font-bold text-lg md:text-xl">{name}</h3>
                <Badge className="border-0 font-semibold" style={{ background: roleBackgrounds[role as keyof typeof roleBackgrounds], color: roleColors[role as keyof typeof roleColors] }}>
                  {role}
                </Badge>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs md:text-sm text-muted-foreground">
                <div className="flex items-center gap-2 truncate">
                  <div className="h-8 w-8 rounded-xl flex items-center justify-center bg-muted flex-shrink-0">
                    <Mail className="h-4 w-4" />
                  </div>
                  <span className="truncate font-medium">{email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl flex items-center justify-center bg-muted flex-shrink-0">
                    <Phone className="h-4 w-4" />
                  </div>
                  <span className="font-medium">{phone}</span>
                </div>
                <div className="flex items-center gap-2 truncate sm:col-span-2">
                  <div className="h-8 w-8 rounded-xl flex items-center justify-center bg-muted flex-shrink-0">
                    <Shield className="h-4 w-4" />
                  </div>
                  <span className="truncate font-medium">{permissions}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-2 w-full lg:w-auto">
            <Button variant="outline" size="sm" className="flex-1 lg:flex-initial text-xs md:text-sm font-semibold" onClick={() => onEdit?.(userData)}>Edit</Button>
            <Button variant="outline" size="sm" className="flex-1 lg:flex-initial text-xs md:text-sm font-semibold" onClick={() => onPermissions?.(userData)}>Permissions</Button>
            {role === "Manager" && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="text-xs md:text-sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-background z-50">
                  <DropdownMenuItem 
                    onClick={() => onDelete?.(userData)}
                    className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Manager
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default UserManagement;
