"use client";

import { cn } from "@/lib/utils";

export type SkillPilotAgentOrbState = "idle" | "thinking" | "speaking";

export interface SkillPilotAgentOrbProps {
  /** Current assistant activity state controlling motion cadence. */
  state?: SkillPilotAgentOrbState;
  /** Responsive preset size for reuse in greetings, headers, or inline states. */
  size?: "sm" | "md" | "lg";
  /** Optional custom accessible label when representing an active state. */
  label?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SkillPilotAgentOrbProps["size"]>, string> = {
  sm: "size-12",
  md: "size-20 sm:size-24",
  lg: "size-24 sm:size-28",
};

const STATE_LABELS: Record<SkillPilotAgentOrbState, string> = {
  idle: "SkillPilot assistant is ready",
  thinking: "SkillPilot assistant is thinking",
  speaking: "SkillPilot assistant is responding",
};

export function SkillPilotAgentOrb({
  state = "idle",
  size = "md",
  label,
  className,
}: SkillPilotAgentOrbProps) {
  const isActive = state !== "idle";
  const accessibleLabel = label ?? STATE_LABELS[state];

  return (
    <div
      data-orb-state={state}
      role={isActive || label ? "status" : undefined}
      aria-label={isActive || label ? accessibleLabel : undefined}
      aria-live={isActive ? "polite" : undefined}
      aria-hidden={!isActive && !label ? true : undefined}
      className={cn(
        "sp-orb-root relative inline-flex shrink-0 items-center justify-center select-none",
        SIZE_CLASSES[size],
        className
      )}
    >
      {/* Ambient outer aura */}
      <span
        aria-hidden="true"
        className="sp-orb-aura pointer-events-none absolute -inset-[22%] rounded-full"
      />

      {/* Thin elliptical orbit track 1 */}
      <span
        aria-hidden="true"
        className="sp-orb-orbit sp-orb-orbit-a pointer-events-none absolute -inset-[10%] rounded-full border border-primary/15 dark:border-primary/25"
      >
        <span className="sp-orb-particle sp-orb-particle-primary" />
      </span>

      {/* Thin elliptical orbit track 2 */}
      <span
        aria-hidden="true"
        className="sp-orb-orbit sp-orb-orbit-b pointer-events-none absolute -inset-[18%] rounded-full border border-transparent"
      >
        <span className="sp-orb-particle sp-orb-particle-soft" />
      </span>

      {/* Secondary drifting speck */}
      <span
        aria-hidden="true"
        className="sp-orb-orbit sp-orb-orbit-c pointer-events-none absolute -inset-[6%] rounded-full border border-transparent"
      >
        <span className="sp-orb-particle sp-orb-particle-tiny" />
      </span>

      {/* Soft gravity-ghost sphere */}
      <span
        aria-hidden="true"
        className="sp-orb-body relative flex size-full items-center justify-center overflow-hidden rounded-full"
      >
        {/* Gently shifting gradient wash inside the bubble */}
        <span className="sp-orb-sheen absolute -inset-[35%] rounded-full" />

        {/* Luminous glowing center core */}
        <span className="sp-orb-core relative size-[44%] rounded-full" />

        {/* Subtle bubble specular highlight */}
        <span className="pointer-events-none absolute left-[18%] top-[14%] h-[26%] w-[34%] -rotate-24 rounded-full bg-white/55 blur-[3px] dark:bg-white/30" />

        {/* Fine glass rim */}
        <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/55 dark:ring-white/20" />
      </span>

      {/* Soft floating ground shadow */}
      <span
        aria-hidden="true"
        className="sp-orb-shadow pointer-events-none absolute -bottom-[14%] h-[14%] w-[62%] rounded-full blur-md"
      />
    </div>
  );
}
