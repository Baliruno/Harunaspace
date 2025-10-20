import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Settings, LogOut, Mail, Phone } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";

interface ProfileDropdownProps {
  onSettingsClick?: () => void;
}

export const ProfileDropdown = ({ onSettingsClick }: ProfileDropdownProps) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  // Extract user info from user metadata or defaults
  const fullName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || "User";
  const email = user?.email || "";
  const phone = user?.user_metadata?.phone || "";
  const avatarUrl = user?.user_metadata?.avatar_url || "";
  const role = sessionStorage.getItem("userRole") || "user";

  const initials = fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = async () => {
    await signOut();
    window.location.href = "/auth";
  };

  const roleColors: Record<string, string> = {
    admin: "default",
    manager: "secondary",
    tenant: "lime",
    support_staff: "outline"
  };

  return (
    <>
      {/* Clickable Avatar - goes to profile */}
      <button 
        onClick={() => navigate('/profile')}
        className="flex items-center gap-2 focus:outline-none group"
      >
        <span className="text-xs md:text-sm hidden sm:inline text-primary-foreground group-hover:opacity-80 transition-opacity">
          {fullName.split(" ")[0]}
        </span>
        <Avatar className="h-7 w-7 md:h-8 md:w-8 cursor-pointer hover:ring-2 hover:ring-white/20 transition-all">
          <AvatarImage src={avatarUrl} alt={fullName} />
          <AvatarFallback className="bg-secondary text-secondary-foreground text-xs md:text-sm font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
      </button>
    </>
  );
};
