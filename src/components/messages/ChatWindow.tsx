import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, MoreVertical, Phone, Video, ArrowLeft, Smile } from "lucide-react";
import { MessageBubble } from "./MessageBubble";
import { useRef, useEffect, useState } from "react";
import EmojiPicker, { EmojiClickData } from "emoji-picker-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";

interface Message {
  id: string;
  content: string;
  time: string;
  sender: "me" | "them";
  read?: boolean;
}

interface ChatWindowProps {
  conversationName: string;
  conversationSubtitle?: string;
  conversationAvatar?: string;
  messages: Message[];
  newMessage: string;
  onMessageChange: (message: string) => void;
  onSendMessage: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  onBack?: () => void;
  showBackButton?: boolean;
  loading?: boolean;
}

export const ChatWindow = ({
  conversationName,
  conversationSubtitle,
  conversationAvatar,
  messages,
  newMessage,
  onMessageChange,
  onSendMessage,
  onKeyPress,
  onBack,
  showBackButton = false,
  loading = false,
}: ChatWindowProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    onMessageChange(newMessage + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  return (
    <div className="h-full min-h-0 flex flex-col bg-background">
      {/* Header - Fixed */}
      <CardHeader className="sticky top-0 z-20 flex-row items-center justify-between py-3 px-4 border-b bg-background shadow-sm">
        <div className="flex items-center gap-3">
          {showBackButton && onBack && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="lg:hidden h-9 w-9"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <Avatar className="h-10 w-10">
            <AvatarImage src={conversationAvatar} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {conversationName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold">{conversationName}</h3>
            <p className="text-xs text-muted-foreground">
              {conversationSubtitle || "Online"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Video className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Phone className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </div>
      </CardHeader>

      {/* Messages Area */}
      <ScrollArea className="flex-1 min-h-0 px-4 bg-muted/20">
        <div className="py-4 space-y-3">
          {loading ? (
            <>
              {[1, 2, 3].map(i => (
                <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                  <Skeleton className="h-16 w-64 rounded-lg" />
                </div>
              ))}
            </>
          ) : (
            <>
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  content={message.content}
                  time={message.time}
                  sender={message.sender}
                  read={message.read}
                />
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </ScrollArea>

      {/* Input Area - Fixed */}
      <CardContent className="sticky bottom-0 z-10 p-4 border-t bg-background">
        <div className="flex gap-2 items-center">
          <Popover open={showEmojiPicker} onOpenChange={setShowEmojiPicker}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 shrink-0 rounded-full hover:bg-accent/20"
              >
                <Smile className="h-5 w-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent 
              side="top" 
              align="start" 
              className="w-auto p-0 border-0 shadow-lg"
              sideOffset={8}
            >
              <EmojiPicker
                onEmojiClick={handleEmojiClick}
                searchDisabled
                skinTonesDisabled
                width={320}
                height={400}
              />
            </PopoverContent>
          </Popover>
          <Input
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => onMessageChange(e.target.value)}
            onKeyPress={onKeyPress}
            className="flex-1 rounded-full bg-muted/50 border-accent/20 focus-visible:ring-accent"
          />
          <Button
            onClick={onSendMessage}
            size="icon"
            className="rounded-full h-10 w-10 shrink-0 bg-accent hover:bg-accent/90"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </div>
  );
};
