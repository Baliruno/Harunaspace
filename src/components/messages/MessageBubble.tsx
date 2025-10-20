import { Check, CheckCheck } from "lucide-react";

interface MessageBubbleProps {
  content: string;
  time: string;
  sender: "me" | "them";
  read?: boolean;
}

export const MessageBubble = ({
  content,
  time,
  sender,
  read = true,
}: MessageBubbleProps) => {
  return (
    <div
      className={`flex ${sender === "me" ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[70%] rounded-2xl px-4 py-2 ${
          sender === "me"
            ? "bg-primary text-primary-foreground rounded-br-sm"
            : "bg-background border rounded-bl-sm"
        }`}
      >
        <p className="text-sm break-words">{content}</p>
        <div className="flex items-center justify-end gap-1 mt-1">
          <span
            className={`text-xs ${
              sender === "me"
                ? "text-primary-foreground/70"
                : "text-muted-foreground"
            }`}
          >
            {time}
          </span>
          {sender === "me" && (
            <span className="text-primary-foreground/70">
              {read ? (
                <CheckCheck className="h-3 w-3" />
              ) : (
                <Check className="h-3 w-3" />
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
