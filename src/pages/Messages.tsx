import { Menu, Home, CreditCard, Wrench, MessageSquare, FileText, Users, Building2, BarChart3, Receipt } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { ConversationList } from "@/components/messages/ConversationList";
import { ChatWindow } from "@/components/messages/ChatWindow";
import { AnnouncementsPanel } from "@/components/messages/AnnouncementsPanel";
import { Button } from "@/components/ui/button";
import { BottomNav, NavItem } from "@/components/ui/bottom-nav";
import { useUserRole } from "@/hooks/useUserRole";
import { useConversations } from "@/hooks/useConversations";
import { useMessages } from "@/hooks/useMessages";
import { useUsers } from "@/hooks/useUsers";
import { useCreateConversation } from "@/hooks/useCreateConversation";
import { useAuth } from "@/contexts/AuthContext";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TenantSidebar } from "@/components/TenantSidebar";
import { ManagerSidebar } from "@/components/ManagerSidebar";
import { AdminSidebar } from "@/components/AdminSidebar";
import { ProfileDropdown } from "@/components/ProfileDropdown";
import logo from "@/assets/logo.png";

const Messages = () => {
  const [newMessage, setNewMessage] = useState("");
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [showAnnouncements, setShowAnnouncements] = useState(true);
  const [showChatWindow, setShowChatWindow] = useState(false);
  const { toast } = useToast();
  const userRole = useUserRole();
  const { user } = useAuth();
  const { conversations, loading: conversationsLoading } = useConversations();
  const { users, loading: usersLoading } = useUsers();
  const { messages, sendMessage: sendMessageToDb, loading: messagesLoading } = useMessages(activeConversationId);
  const { getOrCreateConversation } = useCreateConversation();

  // Get navigation items based on role
  const getNavItems = (): NavItem[] => {
    if (userRole === "tenant") {
      return [
        { icon: <Home className="h-6 w-6" />, label: "Home", path: "/tenant-dashboard" },
        { icon: <CreditCard className="h-6 w-6" />, label: "Payments", path: "/payments" },
        { icon: <Wrench className="h-6 w-6" />, label: "Maintenance", path: "/maintenance" },
        { icon: <MessageSquare className="h-6 w-6" />, label: "Messages", path: "/messages", badge: 2 },
        { icon: <FileText className="h-6 w-6" />, label: "Documents", path: "/documents" },
      ];
    }
    
    if (userRole === "manager") {
      return [
        { icon: <Home className="h-6 w-6" />, label: "Home", path: "/manager-dashboard" },
        { icon: <Users className="h-6 w-6" />, label: "Tenants", path: "/tenants" },
        { icon: <Receipt className="h-6 w-6" />, label: "Expenses", path: "/manager-expenses" },
        { icon: <Building2 className="h-6 w-6" />, label: "Properties", path: "/properties" },
        { icon: <MessageSquare className="h-6 w-6" />, label: "Messages", path: "/messages" },
      ];
    }
    
    if (userRole === "admin") {
      return [
        { icon: <Home className="h-6 w-6" />, label: "Home", path: "/admin-dashboard" },
        { icon: <BarChart3 className="h-6 w-6" />, label: "Reports", path: "/financial-reports" },
        { icon: <Building2 className="h-6 w-6" />, label: "Properties", path: "/property-overview" },
        { icon: <Users className="h-6 w-6" />, label: "Users", path: "/user-management" },
        { icon: <MessageSquare className="h-6 w-6" />, label: "Messages", path: "/messages" },
      ];
    }
    
    // Default fallback
    return [];
  };

  const getDashboardLink = () => {
    if (userRole === "tenant") return "/tenant-dashboard";
    if (userRole === "manager") return "/manager-dashboard";
    if (userRole === "admin") return "/admin-dashboard";
    return "/";
  };

  const navItems = getNavItems();

  // Build conversation list for admins: existing conversations + managers only
  const conversationList = useMemo(() => {
    if (userRole !== "admin" || !user) return conversations;

    // Filter existing conversations to only show those with managers
    const conversationsWithManagers = conversations.filter(conv => {
      const otherParticipant = conv.participants.find(p => p.user_id !== user.id);
      if (!otherParticipant) return false;
      
      // Check if other participant is a manager
      const participantUser = users.find(u => u.id === otherParticipant.user_id);
      return participantUser?.role === 'manager';
    });

    // Get user IDs already in conversations
    const usersInConversations = new Set<string>();
    conversationsWithManagers.forEach(conv => {
      conv.participants.forEach(p => {
        if (p.user_id !== user.id) {
          usersInConversations.add(p.user_id);
        }
      });
    });

    // Add managers not in conversations
    const additionalUsers = users
      .filter(u => u.id !== user.id && !usersInConversations.has(u.id) && u.role === 'manager')
      .map(u => ({
        id: `new-${u.id}`,
        created_at: '',
        updated_at: '',
        participants: [{
          id: '',
          user_id: u.id,
          profiles: {
            full_name: u.full_name,
            avatar_url: u.avatar_url,
            email: u.email
          }
        }],
        unreadCount: 0,
        isNewConversation: true,
        userRole: u.role,
        userProperties: u.properties
      }));

    return [...conversationsWithManagers, ...additionalUsers] as any[];
  }, [conversations, users, userRole, user]);

  const handleSelectConversation = async (id: string) => {
    // Check if this is a new conversation
    if (id.startsWith('new-')) {
      const userId = id.replace('new-', '');
      const conversationId = await getOrCreateConversation(userId);
      if (conversationId) {
        setActiveConversationId(conversationId);
        setShowChatWindow(true);
      }
    } else {
      setActiveConversationId(id);
      setShowChatWindow(true);
    }
  };

  const handleBackToList = () => {
    setShowChatWindow(false);
  };

  const announcements = [
    {
      id: "1",
      title: "Building Maintenance - January 15",
      content: "We will be conducting routine building maintenance on January 15, 2025. Water supply will be interrupted from 9 AM to 2 PM. Please plan accordingly.",
      date: "5 days ago",
      important: true,
    },
    {
      id: "2",
      title: "New Parking Policy",
      content: "Starting February 1st, all residents must register their vehicles. Please visit the management office with your vehicle documents.",
      date: "1 week ago",
    },
    {
      id: "3",
      title: "Holiday Office Hours",
      content: "Our office will be closed on January 1st for New Year's Day. Emergency contacts remain available 24/7.",
      date: "2 weeks ago",
    },
  ];

  const activeConversation = conversationList.find(
    (c) => c.id === activeConversationId
  );

  // Get the other participant's info
  const otherParticipant = activeConversation?.participants?.find(
    (p: any) => p.user_id !== user?.id
  );

  const conversationName = otherParticipant?.profiles?.full_name || "Select a conversation";
  const conversationAvatar = otherParticipant?.profiles?.avatar_url || undefined;
  const conversationSubtitle = otherParticipant?.profiles?.email || "Online";

  const handleSendMessage = async () => {
    if (!newMessage.trim()) {
      toast({
        title: "Error",
        description: "Please enter a message",
        variant: "destructive",
      });
      return;
    }

    if (!activeConversationId) {
      toast({
        title: "Error",
        description: "No conversation selected",
        variant: "destructive",
      });
      return;
    }

    try {
      await sendMessageToDb(newMessage);
      setNewMessage("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <SidebarProvider>
      <div className="h-screen flex w-full bg-background">
        <div className="hidden md:block">
          {userRole === "tenant" && <TenantSidebar />}
          {userRole === "manager" && <ManagerSidebar />}
          {userRole === "admin" && <AdminSidebar />}
        </div>

        <div className="flex-1 flex flex-col pb-20 md:pb-0 min-h-0">
          {/* Header - Hidden on mobile when in chat view */}
          <header className={`glass-header sticky top-0 z-50 ${showChatWindow ? 'hidden md:block' : ''}`}>
            <div className="px-4 py-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={logo} alt="Hanspace Logo" className="h-10 w-10 rounded-2xl" />
                <div className="flex flex-col">
                  <span className="text-lg font-bold tracking-tight text-primary-foreground">Hanspace</span>
                  <span className="text-xs text-primary-foreground/70 hidden sm:inline font-medium">Messages</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowAnnouncements(!showAnnouncements)}
                  className="lg:hidden text-primary-foreground hover:bg-primary-foreground/10"
                >
                  <Menu className="h-5 w-5" />
                </Button>
                <ProfileDropdown />
              </div>
            </div>
          </header>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-hidden w-full">
        <div className="h-full min-h-0 w-full grid grid-cols-1 lg:grid-cols-[320px_1fr_300px]">
          {/* Conversation List - Show on desktop always, on mobile only when chat is not open */}
          <div className={`${showChatWindow ? "hidden" : "block"} lg:block h-full min-h-0 w-full overflow-hidden`}>
            <ConversationList
              conversations={conversationList}
              activeConversationId={activeConversationId}
              onSelectConversation={handleSelectConversation}
              userRole={userRole}
              loading={conversationsLoading || usersLoading}
            />
          </div>

          {/* Chat Window - Show on desktop always, on mobile only when conversation is selected */}
          <div className={`${showChatWindow ? "block" : "hidden"} lg:block h-full min-h-0`}>
            <ChatWindow
              conversationName={conversationName}
              conversationSubtitle={conversationSubtitle}
              conversationAvatar={conversationAvatar}
              messages={messages.map(m => ({
                id: m.id,
                content: m.content,
                time: new Date(m.sent_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
                sender: m.sender_id === user?.id ? "me" : "them",
                read: true
              }))}
              newMessage={newMessage}
              onMessageChange={setNewMessage}
              onSendMessage={handleSendMessage}
              onKeyPress={handleKeyPress}
              onBack={handleBackToList}
              showBackButton={true}
              loading={messagesLoading}
            />
          </div>

          {/* Announcements Panel */}
          <div className={`hidden ${showAnnouncements ? "lg:block" : ""} h-full min-h-0`}>
            <AnnouncementsPanel
              announcements={announcements}
              isVisible={showAnnouncements}
            />
          </div>
        </div>
      </div>

      {/* Bottom Nav - Hidden on mobile when in chat view */}
      {navItems.length > 0 && (
        <div className={showChatWindow ? 'hidden md:block' : ''}>
          <BottomNav items={navItems} />
        </div>
      )}
        </div>
      </div>
    </SidebarProvider>
  );
};


export default Messages;
