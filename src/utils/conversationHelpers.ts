import femaleAvatar from "@/assets/profile-female.jpeg";
import maleManagerAvatar from "@/assets/manager-male.jpg";
import femaleManagerAvatar from "@/assets/manager-female.jpeg";

export interface Conversation {
  id: string;
  name: string;
  lastMessage: string;
  time: string;
  unread: number;
  avatar?: string;
  propertyName?: string;
  propertyImage?: string;
  managerName?: string;
  tenantDetails?: {
    unitNumber: string;
    moveInDate: string;
  };
  role?: 'admin' | 'manager' | 'tenant';
  isPinned?: boolean;
}

export const getAdminConversations = (): Conversation[] => {
  return [
    {
      id: "property-1",
      name: "John Smith",
      managerName: "John Smith",
      propertyName: "Sunset Apartments",
      propertyImage: "/placeholder.svg",
      avatar: maleManagerAvatar,
      lastMessage: "All maintenance requests completed for this week",
      time: "1h ago",
      unread: 0,
      role: "manager",
    },
    {
      id: "property-2",
      name: "Sarah Johnson",
      managerName: "Sarah Johnson",
      propertyName: "Riverside Complex",
      propertyImage: "/placeholder.svg",
      avatar: femaleManagerAvatar,
      lastMessage: "New tenant moved in to Unit 204",
      time: "3h ago",
      unread: 2,
      role: "manager",
    },
    {
      id: "property-3",
      name: "Mike Chen",
      managerName: "Mike Chen",
      propertyName: "Downtown Plaza",
      propertyImage: "/placeholder.svg",
      avatar: maleManagerAvatar,
      lastMessage: "Monthly report is ready for review",
      time: "1 day ago",
      unread: 0,
      role: "manager",
    },
  ];
};

export const getManagerConversations = (): Conversation[] => {
  return [
    {
      id: "admin-1",
      name: "Haruna Enterprises Admin",
      lastMessage: "Please submit this month's financial report",
      time: "30m ago",
      unread: 1,
      role: "admin",
      isPinned: true,
      avatar: femaleManagerAvatar,
    },
    {
      id: "tenant-1",
      name: "Alice Williams",
      tenantDetails: {
        unitNumber: "Unit 101",
        moveInDate: "Jan 2024",
      },
      avatar: femaleAvatar,
      lastMessage: "Thank you for fixing the AC!",
      time: "2h ago",
      unread: 0,
      role: "tenant",
    },
    {
      id: "tenant-2",
      name: "Bob Martinez",
      tenantDetails: {
        unitNumber: "Unit 204",
        moveInDate: "Mar 2024",
      },
      avatar: maleManagerAvatar,
      lastMessage: "When is the next building inspection?",
      time: "5h ago",
      unread: 3,
      role: "tenant",
    },
    {
      id: "tenant-3",
      name: "Carol Davis",
      tenantDetails: {
        unitNumber: "Unit 305",
        moveInDate: "Feb 2024",
      },
      avatar: femaleAvatar,
      lastMessage: "Rent payment completed",
      time: "1 day ago",
      unread: 0,
      role: "tenant",
    },
  ];
};

export const getTenantConversations = (): Conversation[] => {
  return [
    {
      id: "1",
      name: "Property Manager",
      avatar: maleManagerAvatar,
      lastMessage: "Your maintenance request has been assigned",
      time: "2h ago",
      unread: 2,
      role: "manager",
    },
    {
      id: "2",
      name: "Haruna Enterprises",
      avatar: femaleManagerAvatar,
      lastMessage: "Welcome to your new home!",
      time: "3 days ago",
      unread: 0,
      role: "admin",
    },
  ];
};
