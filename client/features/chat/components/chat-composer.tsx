"use client";

import { useRef, type ChangeEvent, type FormEvent } from "react";
import { ArrowUp, Briefcase, FileText, Paperclip, Square, X } from "lucide-react";
import type { AttachedResumeMeta } from "@/features/chat/chat-slice";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";

interface ChatComposerProps {
  draft: string;
  onDraftChange: (value: string) => void;
  jdDraft: string;
  onJdDraftChange: (value: string) => void;
  showJdPanel: boolean;
  onShowJdPanelChange: (open: boolean) => void;
  attachedResume: AttachedResumeMeta | null;
  uploadStatus: string | null;
  fileError: string | null;
  submitError: string | null;
  submitting: boolean;
  generating: boolean;
  onStopGeneration: () => void;
  onFileSelected: (file: File) => void;
  onRemoveResume: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ChatComposer({
  draft, onDraftChange, jdDraft, onJdDraftChange, showJdPanel, onShowJdPanelChange,
  attachedResume, uploadStatus, fileError, submitError, submitting, onFileSelected,
  generating, onStopGeneration, onRemoveResume, onSubmit,
}: ChatComposerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onFileSelected(file);
  }

  return (
    <div className="sticky bottom-0 z-20 mx-auto w-full max-w-3xl shrink-0 bg-transparent pb-4 pt-3 sm:pb-6">
      <form onSubmit={onSubmit} className="rounded-3xl border border-border bg-surface p-2.5 shadow-[0_8px_30px_rgba(18,32,56,0.07)] transition-colors focus-within:border-primary/45 sm:p-3">
        <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={handleFileChange} aria-label="Upload resume PDF" />
        {attachedResume ? <div className="mb-2 flex flex-wrap items-center gap-2 px-1.5">
          <div className="inline-flex max-w-full items-center gap-2 rounded-xl border border-border bg-surface-subtle px-3 py-1.5 text-xs">
            <FileText className="size-3.5 shrink-0 text-primary" />
            <span className="max-w-[200px] truncate font-medium text-foreground">{attachedResume.name}</span>
            <span className="text-muted-foreground">{formatFileSize(attachedResume.sizeBytes)}</span>
            <button type="button" onClick={onRemoveResume} aria-label="Remove resume from this chat" className="ml-0.5 inline-flex size-4 items-center justify-center rounded-full text-muted-foreground hover:bg-surface-muted hover:text-foreground cursor-pointer"><X className="size-3" /></button>
          </div>
        </div> : null}
        {uploadStatus ? <p className="mb-2 px-1.5 text-xs text-muted-foreground" role="status">{uploadStatus}</p> : null}
        {fileError || submitError ? <p className="mb-2 px-1.5 text-xs text-destructive" role="alert">{fileError || submitError}</p> : null}

        {showJdPanel ? <div className="mb-2.5 rounded-2xl border border-border bg-surface-subtle p-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground"><Briefcase className="size-3.5 text-primary" />Job description</span>
            <button type="button" onClick={() => onShowJdPanelChange(false)} aria-label="Close job description box" className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-foreground cursor-pointer"><X className="size-3.5" /></button>
          </div>
          <Textarea value={jdDraft} onChange={(event) => onJdDraftChange(event.target.value)} rows={4} placeholder="Paste the job description here…" className="min-h-[84px] max-h-48 resize-y border-border/80 bg-surface text-sm" />
        </div> : null}

        <Textarea
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          rows={1}
          placeholder="Message SkillPilot…"
          aria-label="Message SkillPilot"
          className="min-h-[44px] max-h-40 resize-none border-0 bg-transparent px-2.5 py-2 text-[15px] shadow-none placeholder:text-muted-foreground/80 focus-visible:ring-0"
        />
        <div className="mt-1 flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={submitting} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted disabled:opacity-50 cursor-pointer" title="Upload a PDF resume"><Paperclip className="size-3.5 text-muted-foreground" /><span>{attachedResume ? "Replace resume" : "Upload resume"}</span></button>
            <button type="button" onClick={() => onShowJdPanelChange(!showJdPanel)} aria-pressed={showJdPanel} className={cn("inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer", showJdPanel || jdDraft.trim() ? "border-primary/40 bg-accent text-accent-foreground" : "border-border bg-surface-subtle text-foreground hover:bg-surface-muted")}><Briefcase className="size-3.5" /><span className="hidden sm:inline">Job description</span><span className="sm:hidden">Job</span></button>
          </div>
          {generating ? (
            <button type="button" onClick={onStopGeneration} aria-label="Stop generating response" title="Stop generating" className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-xs transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"><Square className="size-3.5 fill-current" /></button>
          ) : (
            <button type="submit" disabled={submitting || (!draft.trim() && !jdDraft.trim())} aria-label="Send message" className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"><ArrowUp className="size-4" /></button>
          )}
        </div>
      </form>
      <p className="mt-2 text-center text-[11px] text-muted-foreground/80">Ask a general question anytime, or upload a resume for personalized answers and job comparisons.</p>
    </div>
  );
}
