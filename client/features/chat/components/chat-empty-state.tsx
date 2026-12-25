"use client";

import { Sparkles } from "lucide-react";

const STARTER_PROMPTS = [
  {
    label: "Match a job description",
    prompt: "Compare my resume with this job description and highlight the strongest matching skills.",
    openJd: true,
  },
  {
    label: "Spot missing keywords",
    prompt: "Which important keywords from this role should I make clearer in my resume?",
    openJd: true,
  },
  {
    label: "Review my resume",
    prompt: "What stands out most strongly in my resume, and what could be sharper?",
    openJd: false,
  },
  {
    label: "Prepare for an interview",
    prompt: "Give me likely interview questions based on my background and this role.",
    openJd: true,
  },
];

interface ChatEmptyStateProps {
  firstName?: string;
  onStarterClick: (prompt: string, openJd: boolean) => void;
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
        Ask a question to get started. Upload your resume when you want personalized career guidance.
      </p>
      <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
        {STARTER_PROMPTS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onStarterClick(item.prompt, item.openJd)}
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
