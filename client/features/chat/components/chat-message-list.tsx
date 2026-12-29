"use client";

import { useState } from "react";
import { Check, ChevronDown, Copy, FileText, RotateCcw, Sparkles } from "lucide-react";
import type { ChatMessage } from "@/features/chat/chat-slice";
import { cn } from "@/lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import ReactMarkDown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function FriendlySources({ sources }: { sources: NonNullable<ChatMessage["sources"]> }) {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="mt-2">
      <CollapsibleTrigger asChild>
        <button type="button" className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer">
          <FileText className="size-3" />
          <span>{sources.length} {sources.length === 1 ? "reference" : "references"} from your resume</span>
          <ChevronDown className={cn("size-3 transition-transform duration-150", open && "rotate-180")} />
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 flex flex-wrap gap-1.5">
        {sources.map((src, idx) => (
          <span key={`${src.chunkIndex}-${idx}`} className="rounded-lg border border-border bg-surface-subtle px-2.5 py-1 text-[11px] text-muted-foreground">
            {src.pageNumber !== null ? `Page ${src.pageNumber}` : `Section ${src.chunkIndex + 1}`}
          </span>
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}

export function ChatMessageList({ messages, loading = false, onRegenerate }: { messages: ChatMessage[]; loading?: boolean; onRegenerate?: () => void }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function handleCopy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((current) => (current === id ? null : current)), 1800);
    } catch {
      // Ignore clipboard permission errors.
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6 pb-6" role="log" aria-live="polite" aria-label="Conversation">
      {messages.map((msg, index) => msg.role === "user" ? (
        <div key={msg.id} className="flex justify-end">
          <div className="flex max-w-[88%] flex-col items-end gap-1.5 sm:max-w-[78%]">
          <div className="space-y-2 rounded-3xl rounded-tr-md bg-sidebar-active px-4 py-3 text-sm leading-relaxed text-sidebar-active-fg shadow-xs">
            {msg.attachedResumeName ? <div className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[11px] font-medium text-white/90"><FileText className="size-3 shrink-0" /><span className="truncate">{msg.attachedResumeName}</span></div> : null}
            {msg.jobDescriptionPreview ? <div className="rounded-xl bg-white/10 px-3 py-2 text-xs leading-relaxed text-white/85"><p className="mb-0.5 flex items-center gap-1 font-medium text-white">Job description attached</p><p className="line-clamp-3">{msg.jobDescriptionPreview}</p></div> : null}
            <p className="whitespace-pre-wrap break-words">{msg.content}</p>
          </div>
          {index === messages.length - 1 && onRegenerate ? <button type="button" onClick={onRegenerate} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"><RotateCcw className="size-3" />Retry response</button> : null}
          </div>
        </div>
      ) : (
        <div key={msg.id} className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"><Sparkles className="size-3.5" /></span>
          <div className="min-w-0 flex-1 space-y-1.5 pt-0.5">
            {msg.content ? (
              <div className="break-words text-[15px] leading-relaxed text-foreground">
                <ReactMarkDown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    p: ({ children }) => (
                      <p className="mb-3 leading-7 last:mb-0">{children}</p>
                    ),
                    h1: ({ children }) => (
                      <h2 className="mb-2 mt-5 text-lg font-semibold tracking-tight text-foreground">{children}</h2>
                    ),
                    h2: ({ children }) => (
                      <h3 className="mb-2 mt-5 text-base font-semibold tracking-tight text-foreground">{children}</h3>
                    ),
                    h3: ({ children }) => (
                      <h4 className="mb-1.5 mt-4 text-sm font-semibold text-foreground">{children}</h4>
                    ),
                    ul: ({ children }) => (
                      <ul className="mb-3 list-disc space-y-1.5 pl-6 marker:text-primary">{children}</ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="mb-3 list-decimal space-y-1.5 pl-6 marker:font-semibold marker:text-primary">{children}</ol>
                    ),
                    li: ({ children }) => <li className="pl-1 leading-7">{children}</li>,
                    strong: ({ children }) => (
                      <strong className="font-semibold text-foreground">{children}</strong>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="my-3 border-l-2 border-primary/50 pl-4 text-muted-foreground">{children}</blockquote>
                    ),
                    table: ({ children }) => (
                      <div className="my-4 overflow-x-auto rounded-xl border border-border">
                        <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                          {children}
                        </table>
                      </div>
                    ),
                    th: ({ children }) => (
                      <th className="border-b border-border bg-surface-subtle px-3 py-2.5 font-semibold text-foreground">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="border-b border-border px-3 py-2.5 align-top leading-6 last:border-b-0">
                        {children}
                      </td>
                    ),
                  }}
                >
                  {msg.content}
                </ReactMarkDown>
              </div>
            ) : null}
            {msg.comparison?.length ? <div className="space-y-2">
              {msg.comparison.map((item) => (
                <section key={item.requirementId} className="rounded-xl border border-border bg-surface-subtle p-3 text-sm">
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-foreground">{item.requirement}</p>
                    <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] text-muted-foreground">{item.status.replaceAll("_", " ")}</span>
                  </div>
                  {item.jobEvidence ? <p className="text-xs text-muted-foreground">Job: {item.jobEvidence}</p> : null}
                  {item.resumeEvidence.map((evidence) => <p key={evidence.chunkId} className="mt-1 text-xs text-muted-foreground">Resume: “{evidence.quote}”</p>)}
                </section>
              ))}
            </div> : null}
            {msg.sources && msg.sources.length > 0 ? <FriendlySources sources={msg.sources} /> : null}
            {msg.content ? <div className="flex items-center gap-1 pt-1">
              <button type="button" onClick={() => void handleCopy(msg.id, msg.content)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground cursor-pointer">
                {copiedId === msg.id ? <><Check className="size-3 text-primary" />Copied</> : <><Copy className="size-3" />Copy</>}
              </button>
              {index === messages.length - 1 && onRegenerate ? <button type="button" onClick={onRegenerate} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"><RotateCcw className="size-3" />Regenerate</button> : null}
            </div> : null}
            {!msg.content && msg.comparison?.length && index === messages.length - 1 && onRegenerate ? <button type="button" onClick={onRegenerate} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"><RotateCcw className="size-3" />Regenerate</button> : null}
          </div>
        </div>
      ))}
      {loading ?
        <div className="flex items-start gap-3" role="status" aria-label="Generating response">
          <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"><Sparkles className="size-3.5" /></span>
          <div className="flex items-center gap-2 pt-1 text-sm text-muted-foreground">
            <span className="shimmer font-medium" aria-label="Analyzing your resume">Analyzing your resume…</span>
          </div>
        </div> : null}
    </div>
  );
}
