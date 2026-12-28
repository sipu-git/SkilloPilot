import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProfileMetricCard({
  label,
  value,
  detail,
  icon: Icon,
  className,
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <article className={cn("rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(18,32,56,0.04)]", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 truncate font-display text-2xl font-semibold tracking-tight text-foreground">{value}</p>
        </div>
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{detail}</p>
    </article>
  );
}

export function ProfileCompletionRing({ value }: { value: number }) {
  const percent = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div
      className="grid size-28 shrink-0 place-items-center rounded-full"
      style={{
        background: `conic-gradient(var(--primary) ${percent * 3.6}deg, var(--surface-muted) ${percent * 3.6}deg 360deg)`,
      }}
      role="img"
      aria-label={`Career profile is ${percent}% complete`}
    >
      <div className="grid size-[5.5rem] place-content-center rounded-full bg-card text-center">
        <span className="font-display text-2xl font-semibold leading-none text-foreground">{percent}%</span>
        <span className="mt-1 text-[10px] font-medium text-muted-foreground">complete</span>
      </div>
    </div>
  );
}

export function ProfileProgressBar({
  label,
  value,
  total,
  detail,
}: {
  label: string;
  value: number;
  total: number;
  detail: string;
}) {
  const percent = total > 0 ? Math.max(0, Math.min(100, (value / total) * 100)) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-foreground">{label}</span>
        <span className="text-muted-foreground">{detail}</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-surface-muted"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={value}
      >
        <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
