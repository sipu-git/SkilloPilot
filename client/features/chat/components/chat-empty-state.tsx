"use client";

import { ArrowUpRight, Briefcase, FileText, MessageSquare, Search } from "lucide-react";
import {
  SkillPilotAgentOrb,
  type SkillPilotAgentOrbState,
} from "@/components/ui/skillpilot-agent-orb";

const STARTER_PROMPTS = [
  {
    icon: Briefcase,
    label: "Match a job description",
    prompt: "I’ll paste a job description next. Compare its requirements with my career profile and resume, then show strengths and gaps.",
  },
  {
    icon: Search,
    label: "Spot missing keywords",
    prompt: "I’ll paste a job description next. Identify important keywords I should make clearer in my resume.",
  },
  {
    icon: FileText,
    label: "Review my resume",
    prompt: "What stands out most strongly in my resume, and what could be sharper?",
  },
  {
    icon: MessageSquare,
    label: "Prepare for an interview",
    prompt: "I’ll paste a job description next. Give me likely interview questions based on my background and the role.",
  },
];

interface ChatEmptyStateProps {
  firstName?: string;
  orbState?: SkillPilotAgentOrbState;
  onStarterClick: (prompt: string) => void;
}

export function ChatEmptyState({
  firstName,
  orbState = "idle",
  onStarterClick,
}: ChatEmptyStateProps) {
  return (
    <div className="flex flex-col items-center py-6 text-center sm:py-12">
      <SkillPilotAgentOrb state={orbState} size="md" className="mb-6 sm:mb-7" />
      <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {firstName ? `How can I help, ${firstName}?` : "How can I help today?"}
      </h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        Ask about your career or paste a job description with your question. SkillPilot uses your saved career profile for context.
      </p>
      <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 text-left sm:grid-cols-2">
        {STARTER_PROMPTS.map(({ icon: Icon, label, prompt }) => (
          <button
            key={label}
            type="button"
            onClick={() => onStarterClick(prompt)}
            className="group flex flex-col gap-2 rounded-2xl border border-border/75 bg-card/80 p-4 shadow-[0_2px_10px_rgba(18,32,56,0.03)] backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-[0_8px_24px_rgba(18,32,56,0.07)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.28)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex size-8 items-center justify-center rounded-lg bg-accent/85 text-accent-foreground">
                <Icon className="size-4" />
              </span>
              <ArrowUpRight className="size-4 text-muted-foreground/60 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground group-hover:text-primary">{label}</p>
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {prompt}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
