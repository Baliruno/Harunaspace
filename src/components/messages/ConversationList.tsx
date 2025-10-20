import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

interface ConversationListProps {
  conversations: any[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  userRole: string;
  loading?: boolean;
}

export function ConversationList({
  conversations,
  activeConversationId,
  onSelectConversation,
  userRole,
  loading = false,
}: ConversationListProps) {
  if (loading) {
    return (
      <div className="h-full flex flex-col border-r border-border bg-background">
        <div className="p-4 border-b border-border">
          <h2 className="text-lg font-semibold">Messages</h2>
        </div>
        <div className="p-4 space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-start gap-3">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col border-r border-border bg-background">
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold">Messages</h2>
      </div>
      <ScrollArea className="flex-1">
        <div className="divide-y divide-border">
          {conversations.map((conversation) => {
            // Get other participant info
            const otherParticipant = conversation.participants?.find(
              (p: any) => p.user_id !== conversation.currentUserId
            );

            const displayName = otherParticipant?.profiles?.full_name || "Unknown User";
            const displayAvatar = otherParticipant?.profiles?.avatar_url;
            const lastMessage = conversation.lastMessage?.content || (conversation.isNewConversation ? "Start a conversation" : "No messages yet");
            const time = conversation.lastMessage?.sent_at 
              ? new Date(conversation.lastMessage.sent_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
              : "";

            // Show role badge for admins
            const roleLabel = conversation.userRole 
              ? conversation.userRole.charAt(0).toUpperCase() + conversation.userRole.slice(1)
              : null;

            return (
              <button
                key={conversation.id}
                onClick={() => onSelectConversation(conversation.id)}
                className={`w-full p-4 flex items-start gap-3 hover:bg-accent transition-colors text-left ${
                  activeConversationId === conversation.id ? "bg-accent" : ""
                }`}
              >
                <Avatar className="h-12 w-12 flex-shrink-0">
                  <AvatarImage src={displayAvatar} alt={displayName} />
                  <AvatarFallback>{displayName.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{displayName}</h3>
                      {roleLabel && userRole === "admin" && (
                        <Badge variant="outline" className="text-xs flex-shrink-0">
                          {roleLabel}
                        </Badge>
                      )}
                    </div>
                    {time && (
                      <span className="text-xs text-muted-foreground flex-shrink-0">
                        {time}
                      </span>
                    )}
                  </div>
                  {conversation.userProperties && conversation.userProperties.length > 0 && (
                    <p className="text-xs text-muted-foreground mb-1">
                      Properties: {conversation.userProperties.join(", ")}
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground truncate">
                    {lastMessage}
                  </p>
                </div>
                {conversation.unreadCount > 0 && (
                  <Badge variant="default" className="flex-shrink-0">
                    {conversation.unreadCount}
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
