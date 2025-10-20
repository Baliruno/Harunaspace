import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.97] touch-manipulation select-none relative overflow-hidden",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground rounded-2xl shadow-md active:shadow-sm transition-all duration-200",
        destructive: "bg-destructive text-destructive-foreground rounded-2xl shadow-md active:shadow-sm transition-all duration-200",
        outline: "border-2 border-border text-foreground bg-card rounded-2xl shadow-sm active:shadow-none transition-all duration-200",
        secondary: "text-secondary-foreground rounded-2xl shadow-lg active:shadow-md transition-all duration-200 lime-glow",
        ghost: "hover:bg-muted/80 active:bg-muted rounded-xl transition-all duration-150",
        link: "text-accent underline-offset-4 hover:underline active:opacity-70 transition-opacity duration-150",
        lime: "text-accent-foreground rounded-2xl shadow-lg active:shadow-md transition-all duration-200",
      },
      size: {
        default: "h-12 px-6 py-3 text-base",
        sm: "h-10 rounded-xl px-4 text-sm",
        lg: "h-14 rounded-2xl px-8 text-lg font-bold",
        icon: "h-12 w-12 rounded-2xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    const style = variant === 'secondary' || variant === 'lime' 
      ? { background: 'var(--gradient-accent)' }
      : undefined;
    return (
      <Comp 
        className={cn(buttonVariants({ variant, size, className }))} 
        ref={ref} 
        style={style}
        {...props} 
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
