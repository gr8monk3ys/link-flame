import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// One filled button per view (`default`), a solid keyline for the rest. Focus is
// the global :focus-visible outline in styles/globals.css, so no ring here.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-base font-bold transition-colors duration-150 disabled:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "cta-primary",
        destructive: "cta-secondary border-destructive text-destructive",
        outline: "cta-secondary",
        secondary: "cta-secondary",
        ghost:
          "text-foreground hover:bg-accent",
        link: "link h-auto px-0",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-10 px-3.5",
        lg: "h-14 px-7 text-lg",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
