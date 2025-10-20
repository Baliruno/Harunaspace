import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ImageUpload } from "@/components/ui/image-upload";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, User, Lock, Mail, Phone, Shield, LogOut } from "lucide-react";
import { Link } from "react-router-dom";

const Profile = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Profile state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [role, setRole] = useState("");
  
  // Password state
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      setFullName(data.full_name || "");
      setEmail(data.email || "");
      setPhone(data.phone || "");
      setAvatarUrl(data.avatar_url || "");
      setRole(sessionStorage.getItem("userRole") || "user");
    } catch (error: any) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          phone: phone,
          avatar_url: avatarUrl || null
        })
        .eq('id', user.id);

      if (error) throw error;

      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });

      // Update user metadata in auth
      await supabase.auth.updateUser({
        data: {
          full_name: fullName,
          phone: phone,
          avatar_url: avatarUrl
        }
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "New passwords do not match",
        variant: "destructive",
      });
      return;
    }

    if (newPassword.length < 8) {
      toast({
        title: "Error",
        description: "Password must be at least 8 characters",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      toast({
        title: "Password Changed",
        description: "Your password has been updated successfully.",
      });

      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to change password",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDashboardPath = () => {
    switch (role) {
      case "admin": return "/admin-dashboard";
      case "manager": return "/manager-dashboard";
      case "tenant": return "/tenant-dashboard";
      default: return "/";
    }
  };

  const initials = fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  const roleColors: Record<string, string> = {
    admin: "default",
    manager: "secondary",
    tenant: "lime",
    support_staff: "outline"
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="glass-header sticky top-0 z-50">
        <div className="container mx-auto px-4 py-5">
          <div className="flex items-center gap-3">
            <Link to={getDashboardPath()}>
              <Button variant="ghost" size="sm" className="text-primary-foreground hover:bg-white/10 rounded-xl">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary-foreground" />
              <span className="font-semibold text-primary-foreground">Profile Settings</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {loading ? (
          <div className="space-y-6">
            <Card>
              <CardContent className="p-8">
                <div className="flex items-center gap-6 mb-8">
                  <Skeleton className="h-24 w-24 rounded-full" />
                  <div className="space-y-3 flex-1">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <>
            {/* Profile Header Card */}
            <Card className="mb-6 overflow-hidden border-0 shadow-xl">
              <div className="h-32 bg-gradient-to-r from-primary via-primary/90 to-accent"></div>
              <CardContent className="p-8 -mt-16">
                <div className="flex flex-col md:flex-row items-center md:items-end gap-6 mb-6">
                  <Avatar className="h-32 w-32 border-4 border-background shadow-2xl">
                    <AvatarImage src={avatarUrl} alt={fullName} />
                    <AvatarFallback className="bg-secondary text-secondary-foreground text-3xl font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 text-center md:text-left">
                    <h1 className="text-3xl font-bold mb-2">{fullName || "User"}</h1>
                    <div className="flex flex-col md:flex-row items-center gap-3">
                      <Badge variant={roleColors[role] as any} className="text-sm capitalize">
                        <Shield className="h-3 w-3 mr-1" />
                        {role.replace('_', ' ')}
                      </Badge>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span>{email}</span>
                      </div>
                      {phone && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="h-4 w-4" />
                          <span>{phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Settings Tabs */}
            <Card className="border-0 shadow-xl">
              <CardContent className="p-6 md:p-8">
                <Tabs defaultValue="profile" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 h-12 rounded-2xl mb-8">
                    <TabsTrigger value="profile" className="rounded-xl text-base">
                      <User className="h-4 w-4 mr-2" />
                      Profile
                    </TabsTrigger>
                    <TabsTrigger value="security" className="rounded-xl text-base">
                      <Lock className="h-4 w-4 mr-2" />
                      Security
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="profile" className="space-y-6 mt-6">
                    <form onSubmit={handleProfileUpdate} className="space-y-6">
                      <div className="space-y-3">
                        <Label className="text-base font-semibold">Profile Picture</Label>
                        <div className="rounded-2xl border-2 border-dashed border-border bg-muted/20 p-6">
                          <ImageUpload
                            value={avatarUrl}
                            onChange={setAvatarUrl}
                            bucket="user-avatars"
                            folder={user?.id}
                            maxSizeMB={2}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <Label htmlFor="fullName" className="text-base font-semibold">Full Name</Label>
                          <Input
                            id="fullName"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="h-12 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all"
                            required
                          />
                        </div>
                        <div className="space-y-3">
                          <Label htmlFor="email" className="text-base font-semibold">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={email}
                            disabled
                            className="h-12 rounded-xl border-border/60 bg-muted disabled:opacity-60"
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="phone" className="text-base font-semibold">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+256 700 000000"
                          className="h-12 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all"
                        />
                      </div>

                      <div className="flex justify-end gap-3 pt-6 border-t border-border/50">
                        <Link to={getDashboardPath()}>
                          <Button type="button" variant="outline" className="h-12 px-8 rounded-xl font-semibold">
                            Cancel
                          </Button>
                        </Link>
                        <Button type="submit" disabled={isSubmitting} className="h-12 px-8 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
                          {isSubmitting ? "Saving..." : "Save Changes"}
                        </Button>
                      </div>
                    </form>
                  </TabsContent>

                  <TabsContent value="security" className="space-y-6 mt-6">
                    <form onSubmit={handlePasswordChange} className="space-y-6">
                      <div className="bg-muted/30 rounded-2xl p-6 border border-border/50">
                        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                          <Lock className="h-5 w-5 text-primary" />
                          Change Password
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Update your password to keep your account secure. Make sure it's at least 8 characters long.
                        </p>
                      </div>

                      <div className="space-y-6">
                        <div className="space-y-3">
                          <Label htmlFor="newPassword" className="text-base font-semibold">New Password</Label>
                          <Input
                            id="newPassword"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Minimum 8 characters"
                            minLength={8}
                            className="h-12 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all"
                            required
                          />
                        </div>
                        <div className="space-y-3">
                          <Label htmlFor="confirmPassword" className="text-base font-semibold">Confirm New Password</Label>
                          <Input
                            id="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter new password"
                            minLength={8}
                            className="h-12 rounded-xl border-border/60 bg-muted/30 focus:bg-background transition-all"
                            required
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-6 border-t border-border/50">
                        <Link to={getDashboardPath()}>
                          <Button type="button" variant="outline" className="h-12 px-8 rounded-xl font-semibold">
                            Cancel
                          </Button>
                        </Link>
                        <Button type="submit" disabled={isSubmitting} className="h-12 px-8 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
                          {isSubmitting ? "Changing..." : "Change Password"}
                        </Button>
                      </div>
                    </form>

                    {/* Logout Section */}
                    <div className="mt-8 pt-8 border-t border-destructive/20">
                      <div className="bg-destructive/5 rounded-2xl p-6 border border-destructive/20">
                        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2 text-destructive">
                          <LogOut className="h-5 w-5" />
                          Logout
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Sign out of your account on this device.
                        </p>
                        <Button 
                          onClick={async () => {
                            await supabase.auth.signOut();
                            window.location.href = "/auth";
                          }}
                          variant="destructive" 
                          className="h-12 px-8 rounded-xl font-semibold"
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Logout
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default Profile;
