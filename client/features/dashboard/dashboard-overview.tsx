"use client";

import Link from "next/link";
import { useQuery } from "@apollo/client/react";
import { ArrowRight, BriefcaseBusiness, FileText, MessageSquareText, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DASHBOARD_SUMMARY_QUERY, type DashboardSummaryData } from "@/features/dashboard/dashboard.graphql";
import { useAuth } from "@/features/auth/use-auth";
import { useChat } from "@/features/chat/use-chat";
import { parseApolloError } from "@/lib/graphql-errors";

function formatDate(value?: string | null) {
  if (!value) return "Recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

export function DashboardOverview() {
  const { user } = useAuth();
  const { threads, selectThread } = useChat();
  const { data, loading, error, refetch } = useQuery<DashboardSummaryData>(DASHBOARD_SUMMARY_QUERY);
  const summary = data?.dashboardSummary;
  const name = summary?.profile.displayName?.trim() || summary?.profile.fullName?.trim() || user?.fullName?.trim() || "there";

  if (loading && !summary) {
    return (
      <section className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8" aria-label="Loading dashboard">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-80 max-w-full" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-32 rounded-2xl" />)}
        </div>
        <Skeleton className="h-52 rounded-2xl" />
      </section>
    );
  }

  if (error || !summary) {
    const message = parseApolloError(error, "We couldn’t load your dashboard summary.").message;
    return (
      <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Card><CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">{message}</p>
          <button className="text-sm font-semibold text-primary" onClick={() => void refetch()}>Try again</button>
        </CardContent></Card>
      </section>
    );
  }

  const cards = [
    { label: "Resumes uploaded", value: summary.resumeCount, detail: `${summary.readyResumeCount} ready to use`, icon: FileText, tone: "bg-emerald-50 text-emerald-700" },
    { label: "Career conversations", value: summary.conversationCount, detail: "Saved and ready to continue", icon: MessageSquareText, tone: "bg-sky-50 text-sky-700" },
    { label: "Current target", value: summary.profile.targetRole || "Add a role", detail: "Personalize your guidance", icon: BriefcaseBusiness, tone: "bg-amber-50 text-amber-700", textValue: true },
    { label: "Experience", value: summary.profile.experienceYears == null ? "Add years" : `${summary.profile.experienceYears} years`, detail: "Used to tailor career advice", icon: Sparkles, tone: "bg-violet-50 text-violet-700", textValue: true },
  ];

  return (
    <section className="mx-auto w-full max-w-6xl space-y-7 px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
      <header className="space-y-2">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary"><Sparkles className="size-4" /> Your career workspace</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Welcome back, {name}</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">Your resume, job research, and conversations are together here. Pick up where you left off or start a new question.</p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, detail, icon: Icon, tone, textValue }) => (
          <Card key={label} className="overflow-hidden">
            <CardContent className="flex min-h-32 items-start gap-3 p-4 sm:p-5">
              <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${tone}`}><Icon className="size-5" /></span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{label}</p>
                <p className={`mt-1 truncate font-display font-semibold text-foreground ${textValue ? "text-lg" : "text-3xl"}`}>{value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h2 className="font-display text-lg font-semibold text-foreground">Continue your career work</h2><p className="mt-1 text-sm text-muted-foreground">Ask about your resume, compare a role, or prepare for an interview.</p></div>
              <Link href="#assistant" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">Open assistant <ArrowRight className="size-4" /></Link>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                ["Review my resume", "Find strengths and evidence to improve"],
                ["Compare a job", "See how your experience matches a role"],
                ["Prepare for an interview", "Practice role-specific questions"],
              ].map(([title, description]) => (
                <Link key={title} href="#assistant" className="group rounded-xl border border-border bg-surface-subtle p-4 transition hover:border-primary/40 hover:bg-accent/40">
                  <p className="text-sm font-semibold text-foreground">{title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p><ArrowRight className="mt-3 size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3"><div><h2 className="font-display text-lg font-semibold text-foreground">Recent conversations</h2><p className="mt-1 text-sm text-muted-foreground">Your saved chats, newest first.</p></div><MessageSquareText className="size-5 text-primary" /></div>
            {summary.recentConversations.length ? (
              <ul className="mt-4 divide-y divide-border">
                {summary.recentConversations.map((conversation) => (
                  <li key={conversation.id}>
                    <button type="button" onClick={() => { const thread = threads.find((item) => item.serverConversationId === conversation.id); if (thread) selectThread(thread.id); document.getElementById("assistant")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="flex w-full items-center gap-3 py-3 text-left hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-muted-foreground"><MessageSquareText className="size-4" /></span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-foreground">{conversation.title}</span><span className="text-xs text-muted-foreground">Updated {formatDate(conversation.updatedAt)}</span></span>
                      <ArrowRight className="size-4 text-muted-foreground" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-border bg-surface-subtle px-4 py-6 text-center"><p className="text-sm font-medium text-foreground">No saved conversations yet</p><p className="mt-1 text-xs text-muted-foreground">Start a conversation with your assistant and it will appear here.</p><Link href="#assistant" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">Start chatting <ArrowRight className="size-4" /></Link></div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3"><span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground"><FileText className="size-5" /></span><div><h2 className="text-sm font-semibold text-foreground">Latest resume</h2><p className="mt-1 break-all text-sm text-muted-foreground">{summary.latestResume?.originalName ?? "No resume uploaded yet"}</p>{summary.latestResume ? <p className="mt-1 text-xs text-muted-foreground">Status: {summary.latestResume.status.toLowerCase().replaceAll("_", " ")} · Updated {formatDate(summary.latestResume.updatedAt)}</p> : null}</div></div>
          <Link href="#assistant" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-[#0d655e]">{summary.latestResume ? "Ask about your resume" : "Upload a resume"}<ArrowRight className="size-4" /></Link>
        </CardContent>
      </Card>
    </section>
  );
}
