import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell } from "lucide-react";

interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  important?: boolean;
}

interface AnnouncementsPanelProps {
  announcements: Announcement[];
  isVisible: boolean;
}

export const AnnouncementsPanel = ({
  announcements,
  isVisible,
}: AnnouncementsPanelProps) => {
  if (!isVisible) return null;

  return (
    <div className="h-full border-l bg-background">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-secondary" />
          Announcements
        </CardTitle>
      </CardHeader>
      <ScrollArea className="h-[calc(100vh-8rem)]">
        <div className="p-4 space-y-3">
          {announcements.map((announcement) => (
            <Card
              key={announcement.id}
              className={`transition-all hover:shadow-md ${
                announcement.important ? "border-l-4 border-l-secondary" : ""
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-sm">
                    {announcement.title}
                  </h4>
                  {announcement.important && (
                    <Badge className="bg-secondary text-secondary-foreground text-xs">
                      Important
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                  {announcement.content}
                </p>
                <p className="text-xs text-muted-foreground">
                  {announcement.date}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};
