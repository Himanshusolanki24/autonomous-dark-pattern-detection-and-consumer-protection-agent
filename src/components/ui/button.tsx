"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[15px] font-semibold transition-[color,background-color,border-color,transform,box-shadow] duration-200 active:scale-[0.975] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-marker text-[#1a1400] hover:bg-[#ffe07a]",
        destructive: "bg-[#b4232a] text-white shadow-sm hover:bg-[#9a1d24]",
        outline:
          "bg-[#2a2e36] text-foreground hover:bg-[#363b45]",
        ghost: "text-foreground hover:bg-zinc-100",
        secondary: "bg-zinc-100 text-foreground hover:bg-zinc-200",
        success: "bg-[#0b7a5c] text-white shadow-sm hover:bg-[#096a50]",
        soft: "bg-brand-soft text-blue-700 hover:bg-blue-100",
        marker: "bg-marker text-[#0b0b0c] shadow-[0_1px_0_rgba(255,255,255,0.4)_inset] hover:bg-[#ffcf2e]",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-9 px-4 text-[14px]",
        lg: "h-12 px-6 text-[16px]",
        icon: "h-10 w-10",
        iconSm: "h-8 w-8",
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
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
