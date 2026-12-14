import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background min-h-[44px]",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary-dark",
        secondary:
          "bg-primary-soft text-primary hover:bg-primary-soft/80",
        outline:
          "border border-border bg-surface text-foreground hover:bg-primary-soft/60",
        ghost:
          "text-foreground hover:bg-primary-soft/60",
        destructive:
          "bg-danger text-white shadow-sm hover:bg-danger/90",
        link:
          "text-primary underline-offset-4 hover:underline min-h-0",
      },
      size: {
        default: "px-4 py-2.5",
        sm: "min-h-[36px] rounded-lg px-3 py-1.5 text-xs",
        lg: "min-h-[48px] px-6 py-3 text-base",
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
