import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background min-h-[44px]",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(31,58,110,0.18)] hover:bg-primary-dark active:translate-y-[0.5px]",
        secondary:
          "bg-primary-soft text-primary hover:bg-primary-soft/80",
        outline:
          "border border-border bg-surface text-foreground hover:border-primary/30 hover:bg-primary-soft/45",
        ghost:
          "text-foreground hover:bg-primary-soft/55",
        destructive:
          "bg-danger text-white shadow-[0_1px_2px_rgba(185,28,28,0.18)] hover:bg-danger/90",
        link:
          "text-primary underline-offset-4 hover:underline min-h-0",
      },
      size: {
        default: "px-4 py-2",
        sm: "min-h-[38px] rounded-lg px-3 py-1.5 text-xs",
        lg: "min-h-[48px] rounded-lg px-6 py-3 text-sm",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
