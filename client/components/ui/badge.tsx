import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-border bg-secondary text-secondary-foreground",
        outline: "border-border bg-surface text-foreground",
        accent: "border-[#99e2d8] bg-[#e6f6f3] text-[#0f5f59]",
        supported: "border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46]",
        partial: "border-[#fde68a] bg-[#fffbeb] text-[#92400e]",
        missing: "border-[#fecdd3] bg-[#fff1f2] text-[#881337]",
        unavailable: "border-[#d8d2c5] bg-[#f3efe7] text-[#526075]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
