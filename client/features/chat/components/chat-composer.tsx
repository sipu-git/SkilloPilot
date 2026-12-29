"use client";

import { useRef, type FormEvent } from "react";
import { ArrowUp, Square } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface ChatComposerProps {
  draft: string;
  onDraftChange: (value: string) => void;
  submitError: string | null;
  submitting: boolean;
  generating: boolean;
  onStopGeneration: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function ChatComposer({
  draft,
  onDraftChange,
  submitError,
  submitting,
  generating,
  onStopGeneration,
  onSubmit,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  return (
    <div className="sticky bottom-0 z-20 mx-auto w-full max-w-4xl shrink-0 bg-transparent pb-4 pt-3 sm:pb-6">
      <form
        onSubmit={onSubmit}
        className="rounded-4xl border border-border bg-surface p-2.5 shadow-[0_8px_30px_rgba(18,32,56,0.07)] transition-colors focus-within:border-primary/45 sm:p-3"
      >
        {submitError ? (
          <p className="mb-2 px-1.5 text-xs text-destructive" role="alert">{submitError}</p>
        ) : null}
        <Textarea
          ref={textareaRef}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          rows={2}
          placeholder="Ask about your career, or paste a job description and tell SkillPilot what you need…"
          aria-label="Ask SkillPilot a career question or paste a job description"
          className="min-h-[64px] max-h-56 resize-y border-0 bg-transparent px-2.5 py-2 text-[15px] shadow-none placeholder:text-muted-foreground/80 focus-visible:ring-0"
        />
        <div className="mt-1 flex items-center justify-between gap-2 px-1">
          <p className="px-1 text-[11px] text-muted-foreground/80">
            Your career profile and active resume provide your career context.
          </p>
          {generating ? (
            <button
              type="button"
              onClick={onStopGeneration}
              aria-label="Stop generating response"
              title="Stop generating"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-xs transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <Square className="size-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting || !draft.trim()}
              aria-label="Send message"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <ArrowUp className="size-4" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
