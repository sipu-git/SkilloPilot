"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

type RingSize = "sm" | "md" | "lg";

const sizeMap: Record<RingSize, { px: number; stroke: number; text: string; caption: string }> = {
  sm: { px: 76, stroke: 7, text: "text-base", caption: "text-[9px]" },
  md: { px: 96, stroke: 8, text: "text-xl", caption: "text-[10px]" },
  lg: { px: 136, stroke: 10, text: "text-3xl", caption: "text-[11px]" },
};

export interface ScoreRingProps {
  value: number;
  caption?: string;
  label?: string;
  size?: RingSize;
  className?: string;
}

export function ScoreRing({
  value,
  caption,
  label = "Score",
  size = "md",
  className,
}: ScoreRingProps) {
  const gradientId = useId();
  const safeValue = Math.max(0, Math.min(100, Math.round(value)));
  const config = sizeMap[size];
  const radius = (config.px - config.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - safeValue / 100);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safeValue}
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: config.px, height: config.px }}
    >
      <svg
        width={config.px}
        height={config.px}
        viewBox={`0 0 ${config.px} ${config.px}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--profile-score-start, var(--primary))" />
            <stop offset="100%" stopColor="var(--profile-score-end, #2dd4bf)" />
          </linearGradient>
        </defs>
        <circle
          cx={config.px / 2}
          cy={config.px / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-muted)"
          strokeWidth={config.stroke}
        />
        <circle
          cx={config.px / 2}
          cy={config.px / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={config.stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center" aria-hidden="true">
        <span className={cn("font-display font-semibold tabular-nums leading-none text-foreground", config.text)}>
          {safeValue}%
        </span>
        {caption ? (
          <span className={cn("mt-1 text-muted-foreground", config.caption)}>{caption}</span>
        ) : null}
      </div>
    </div>
  );
}
