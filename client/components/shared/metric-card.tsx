import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface MetricCardProps {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  tone?: string;
  textValue?: boolean;
  className?: string;
}

export function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "bg-accent text-accent-foreground",
  textValue = false,
  className,
}: MetricCardProps) {
  return (
    <Card
      className={cn(
        "group h-full transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_8px_24px_rgba(18,32,56,0.07)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.3)]",
        className
      )}
    >
      <CardContent className="flex min-h-28 items-start gap-3.5 p-4 sm:p-5">
        <span
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105",
            tone
          )}
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p
            className={cn(
              "mt-1 truncate font-display font-semibold tracking-tight text-foreground tabular-nums",
              textValue ? "text-lg leading-snug" : "text-2xl sm:text-[26px] leading-tight"
            )}
          >
            {value}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
      </CardContent>
    </Card>
  );
}
