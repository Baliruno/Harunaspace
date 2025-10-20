import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export interface NavItem {
  icon: React.ReactNode;
  label: string;
  path: string;
  badge?: number;
}

interface BottomNavProps {
  items: NavItem[];
}

export function BottomNav({ items }: BottomNavProps) {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-card/95 backdrop-blur-xl border-t border-border/50 safe-bottom">
      <div className="flex items-center justify-around h-16 px-1">
        {items.map((item) => {
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 flex-1 h-full rounded-2xl mx-1 transition-all duration-200 active:scale-95 relative touch-manipulation",
                isActive 
                  ? "text-accent" 
                  : "text-muted-foreground"
              )}
            >
              <div className="relative">
                <div className={cn(
                  "p-2 rounded-2xl transition-all duration-200",
                  isActive && "bg-accent/15"
                )}>
                  <div className={cn(
                    "transition-all duration-200",
                    isActive && "scale-110"
                  )}>
                    {item.icon}
                  </div>
                </div>
                {item.badge && item.badge > 0 && (
                  <Badge 
                    variant="lime"
                    className="absolute -top-1 -right-1 h-5 min-w-5 px-1.5 flex items-center justify-center text-[10px] rounded-full font-bold shadow-lg"
                  >
                    {item.badge > 9 ? '9+' : item.badge}
                  </Badge>
                )}
              </div>
              <span className={cn(
                "text-[11px] font-medium transition-all duration-200",
                isActive ? "font-bold" : "font-normal"
              )}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
