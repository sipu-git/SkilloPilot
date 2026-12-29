"use client";

import { cn } from "@/lib/utils";

type ProgressTone = "primary" | "emerald" | "amber" | "rose";

const toneClasses: Record<ProgressTone, string> = {
  primary: "from-primary/65 via-primary to-teal-400",
  emerald: "from-emerald-500/75 to-emerald-400",
  amber: "from-amber-500/75 to-amber-400",
  rose: "from-rose-500/75 to-rose-400",
};

export interface ProgressProps {
  value: number;
  label?: string;
  showValue?: boolean;
  tone?: ProgressTone;
  className?: string;
  barClassName?: string;
}

export function Progress({
  value,
  label,
  showValue = true,
  tone = "primary",
  className,
  barClassName,
}: ProgressProps) {
  const safeValue = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div className={cn("w-full", className)}>
      {label || showValue ? (
        <div className="mb-2 flex items-center justify-between gap-3 text-xs">
          {label ? <span className="font-medium text-foreground">{label}</span> : <span />}
          {showValue ? (
            <span className="tabular-nums font-medium text-muted-foreground">{safeValue}%</span>
          ) : null}
        </div>
      ) : null}
      <div
        className={cn("h-2 w-full overflow-hidden rounded-full bg-surface-muted/90", barClassName)}
        role="progressbar"
        aria-label={label ?? "Progress"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={safeValue}
      >
        <div
          className={cn(
            "h-full rounded-full bg-gradient-to-r transition-[width] duration-500 ease-out",
            toneClasses[tone]
          )}
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
}
