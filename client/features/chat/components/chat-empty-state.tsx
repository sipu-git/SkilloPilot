"use client";

import { Sparkles } from "lucide-react";

const STARTER_PROMPTS = [
  {
    label: "Match a job description",
    prompt: "I’ll paste a job description next. Compare its requirements with my career profile and resume, then show strengths and gaps.",
  },
  {
    label: "Spot missing keywords",
    prompt: "I’ll paste a job description next. Identify important keywords I should make clearer in my resume.",
  },
  {
    label: "Review my resume",
    prompt: "What stands out most strongly in my resume, and what could be sharper?",
  },
  {
    label: "Prepare for an interview",
    prompt: "I’ll paste a job description next. Give me likely interview questions based on my background and the role.",
  },
];

interface ChatEmptyStateProps {
  firstName?: string;
  onStarterClick: (prompt: string) => void;
}

export function ChatEmptyState({ firstName, onStarterClick }: ChatEmptyStateProps) {
  return (
    <div className="flex flex-col items-center py-6 text-center sm:py-12">
      <span className="mb-5 inline-flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <Sparkles className="size-5" />
      </span>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {firstName ? `How can I help, ${firstName}?` : "How can I help today?"}
      </h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        Ask about your career or paste a job description with your question. SkillPilot uses your saved career profile for context.
      </p>
      <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
        {STARTER_PROMPTS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onStarterClick(item.prompt)}
            className="group rounded-2xl border border-border bg-surface px-4 py-3.5 shadow-[0_1px_2px_rgba(18,32,56,0.03)] transition-colors hover:border-primary/40 hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            <p className="text-sm font-medium text-foreground group-hover:text-primary">{item.label}</p>
            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {item.prompt}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
