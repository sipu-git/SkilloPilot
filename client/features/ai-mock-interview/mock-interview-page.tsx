"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { ArrowUpRight, Clock3, FileText, History, Mic2, RotateCcw, Sparkles } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CAREER_RESUMES_QUERY, type CareerResumesData } from "@/features/profile/profile.graphql";
import { parseApolloError } from "@/lib/graphql-errors";
import {
  MY_MOCK_INTERVIEW_SESSIONS,
  START_MOCK_INTERVIEW,
  SUBMIT_MOCK_INTERVIEW_ANSWER,
} from "./mock-interview.graphql";
import type {
  MockInterviewAnswerResult,
  MockInterviewMode,
  MockInterviewSession,
  MockInterviewTurn,
  MyMockInterviewSessionsData,
  MyMockInterviewSessionsVariables,
  StartMockInterviewData,
  StartMockInterviewVariables,
  SubmitMockInterviewAnswerData,
  SubmitMockInterviewAnswerVariables,
} from "./mock-interview.types";
import { InterviewFeedbackCard, InterviewQuestionCard } from "./components/interview-question-card";
import { InterviewResultsPanel } from "./components/interview-results-panel";
import { InterviewSetupCard } from "./components/interview-setup-card";
import { VoiceAnswerCard } from "./components/voice-answer-card";
import { useRouter } from "next/navigation";

function formatSessionDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function RecentInterviewSessions({
  sessions,
  activeSessionId,
  onSelect,
}: {
  sessions: MockInterviewSession[];
  activeSessionId: string | null;
  onSelect: (session: MockInterviewSession) => void;
}) {
  return (
    <Card className="h-fit">
      <div className="flex items-center gap-2 border-b border-border/70 px-4 py-4">
        <History className="size-4 text-primary" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-foreground">Recent interviews</h2>
      </div>
      <div className="space-y-2 p-3">
        {sessions.length === 0 ? (
          <p className="px-2 py-3 text-sm leading-6 text-muted-foreground">Your completed and in-progress sessions will appear here.</p>
        ) : sessions.map((session) => {
          const isActive = session.id === activeSessionId;
          return (
            <button
              key={session.id}
              type="button"
              onClick={() => onSelect(session)}
              aria-pressed={isActive}
              className={`w-full rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isActive ? "border-primary/35 bg-accent/70" : "border-transparent hover:border-border hover:bg-surface-muted/50"}`}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-foreground">{session.targetRole || "Role-based interview"}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-1 text-xs text-muted-foreground"><Clock3 className="size-3" aria-hidden="true" />{formatSessionDate(session.updatedAt)}<span aria-hidden="true">·</span>{session.mode === "VOICE" ? "Voice" : "Text"}</span>
                </span>
                <Badge variant={session.status === "COMPLETED" ? "supported" : session.status === "IN_PROGRESS" ? "accent" : "unavailable"}>
                  {session.status === "COMPLETED" ? `${session.overallScore ?? 0}%` : session.status === "IN_PROGRESS" ? "In progress" : session.status.toLowerCase()}
                </Badge>
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

export function MockInterviewPage() {
  const [session, setSession] = useState<MockInterviewSession | null>(null);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [questionCount, setQuestionCount] = useState(8);
  const [mode, setMode] = useState<MockInterviewMode>("TEXT");
  const [answer, setAnswer] = useState("");
  const [latestFeedbackId, setLatestFeedbackId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const router = useRouter();

  const resumesQuery = useQuery<CareerResumesData>(CAREER_RESUMES_QUERY, {
    fetchPolicy: "cache-and-network",
  });
  const sessionsQuery = useQuery<MyMockInterviewSessionsData, MyMockInterviewSessionsVariables>(MY_MOCK_INTERVIEW_SESSIONS, {
    variables: { limit: 8 },
    fetchPolicy: "cache-and-network",
  });
  const [startMockInterview, { loading: starting }] = useMutation<StartMockInterviewData, StartMockInterviewVariables>(START_MOCK_INTERVIEW);
  const [submitMockInterviewAnswer, { loading: submitting }] = useMutation<SubmitMockInterviewAnswerData, SubmitMockInterviewAnswerVariables>(SUBMIT_MOCK_INTERVIEW_ANSWER);

  const resumes = resumesQuery.data?.careerResumes ?? [];
  const sessions = sessionsQuery.data?.myMockInterviewSessions ?? [];
  const currentTurn = session?.turns.find((turn) => !turn.answeredAt) ?? null;
  const answeredTurns = session?.turns.filter((turn) => Boolean(turn.answeredAt)) ?? [];
  const feedbackTurn = session?.turns.find((turn) => turn.id === latestFeedbackId)
    ?? answeredTurns[answeredTurns.length - 1]
    ?? null;

  useEffect(() => {
    if (!selectedResumeId && resumes.length > 0) {
      const preferredResume = resumes.find((resume) => resume.isActive && resume.status === "READY")
        ?? resumes.find((resume) => resume.status === "READY");
      if (preferredResume) setSelectedResumeId(preferredResume.id);
    }
  }, [resumes, selectedResumeId]);

  async function handleStart() {
    setActionError(null);
    try {
      const response = await startMockInterview({
        variables: {
          input: {
            resumeId: selectedResumeId,
            jobDescription,
            questionCount,
            mode,
          },
        },
      });
      const nextSession = response.data?.startMockInterview;
      if (!nextSession) throw new Error("The server did not return the interview session.");
      setSession(nextSession);
      setAnswer("");
      setLatestFeedbackId(null);
      void sessionsQuery.refetch().catch(() => undefined);
    } catch (error) {
      setActionError(parseApolloError(error, "Could not prepare your interview.").message);
    }
  }

  async function handleSubmitAnswer() {
    if (!session || !currentTurn || answer.trim().length < 5) return;
    setActionError(null);
    try {
      const response = await submitMockInterviewAnswer({
        variables: {
          input: {
            sessionId: session.id,
            turnId: currentTurn.id,
            answer: answer.trim(),
          },
        },
      });
      const result = response.data?.submitMockInterviewAnswer;
      if (!result) throw new Error("The server did not return feedback for your answer.");
      applyAnswerResult(result);
    } catch (error) {
      setActionError(parseApolloError(error, "Could not submit your answer.").message);
    }
  }

  function applyAnswerResult(result: MockInterviewAnswerResult) {
    setSession((previous) => previous ? {
      ...previous,
      status: result.status,
      overallScore: result.overallScore ?? previous.overallScore,
      communicationScore: result.communicationScore ?? previous.communicationScore,
      completedAt: result.status === "COMPLETED" ? new Date().toISOString() : previous.completedAt,
      turns: previous.turns.map((turn) => turn.id === result.answeredTurn.id ? result.answeredTurn : turn),
    } : previous);
    setLatestFeedbackId(result.answeredTurn.id);
    setAnswer("");
    void sessionsQuery.refetch().catch(() => undefined);
  }

  function handleSelectSession(selected: MockInterviewSession) {
    setSession(selected);
    setMode(selected.mode);
    setAnswer("");
    const previousAnswers = selected.turns.filter((turn) => Boolean(turn.answeredAt));
    setLatestFeedbackId(previousAnswers[previousAnswers.length - 1]?.id ?? null);
    setActionError(null);
  }

  function handleStartAnother() {
    setSession(null);
    setMode("TEXT");
    setLatestFeedbackId(null);
    setAnswer("");
    setActionError(null);
  }

  if (resumesQuery.loading && !resumesQuery.data) {
    return <div className="mx-auto w-full max-w-6xl space-y-5 py-8" aria-label="Loading interview setup"><Skeleton className="h-12 w-2/3" /><Skeleton className="h-80 rounded-2xl" /></div>;
  }

  if (resumesQuery.error && !resumesQuery.data) {
    return <p role="alert" className="mx-auto mt-8 max-w-3xl rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{parseApolloError(resumesQuery.error, "Could not load your career profile resumes.").message}</p>;
  }

  const recentSessions = sessions.filter((item) => item.turns.length > 0 && item.status !== "FAILED");

  return (
    <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hidden">
      <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8" aria-labelledby="mock-interview-page-title">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary"><Mic2 className="size-4" aria-hidden="true" /> AI interview practice</p>
            <h1 id="mock-interview-page-title" className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Practice for the conversation that matters.</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Get role-specific questions, answer at your pace, and receive structured feedback grounded in your resume and the job description.</p>
          </div>
          <div className="inline-flex shrink-0 items-center gap-2">
            <Button type="button" onClick={() => router.back()} variant="navy">Back</Button>
            <Button type="button" variant="outline" onClick={handleStartAnother}><RotateCcw aria-hidden="true" /> New interview</Button>
          </div>
        </header>

        {actionError ? <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{actionError}</p> : null}

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-4">
            {!session ? (
              <InterviewSetupCard
                resumes={resumes}
                selectedResumeId={selectedResumeId}
                jobDescription={jobDescription}
                questionCount={questionCount}
                mode={mode}
                loading={starting}
                resumesLoading={resumesQuery.loading}
                onResumeChange={setSelectedResumeId}
                onJobDescriptionChange={setJobDescription}
                onQuestionCountChange={setQuestionCount}
                onModeChange={setMode}
                onStart={() => void handleStart()}
              />
            ) : session.status === "COMPLETED" ? (
              <InterviewResultsPanel session={session} onStartAnother={handleStartAnother} />
            ) : currentTurn ? (
              <>
                {feedbackTurn ? <InterviewFeedbackCard turn={feedbackTurn} /> : null}
                {session.mode === "VOICE" ? (
                  <VoiceAnswerCard
                    sessionId={session.id}
                    turn={currentTurn}
                    total={session.questionCount}
                    submitting={submitting}
                    onAnswerSubmitted={applyAnswerResult}
                  />
                ) : (
                  <InterviewQuestionCard
                    turn={currentTurn}
                    total={session.questionCount}
                    answer={answer}
                    submitting={submitting}
                    onAnswerChange={setAnswer}
                    onSubmit={() => void handleSubmitAnswer()}
                  />
                )}
              </>
            ) : (
              <Card><CardContent className="space-y-3 p-6">
                <h2 className="font-semibold text-foreground">This session has no available question.</h2>
                <p className="text-sm text-muted-foreground">Start another interview or reopen a completed session to review its feedback.</p>
                <Button type="button" variant="outline" onClick={handleStartAnother}>Set up another interview</Button>
              </CardContent></Card>
            )}
          </div>

          <aside className="space-y-4" aria-label="Interview session information">
            {session ? (
              <Card>
                <CardContent className="space-y-4 p-4">
                  <div className="flex items-start gap-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary" aria-hidden="true">{session.mode === "VOICE" ? <Mic2 className="size-4" /> : <FileText className="size-4" />}</div>
                    <div className="min-w-0"><p className="text-sm font-semibold text-foreground">{session.mode === "VOICE" ? "Voice interview" : "Text interview"}</p><p className="mt-1 break-all text-xs text-muted-foreground">{session.resumeName || "Saved resume"}</p></div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 border-t border-border/70 pt-3">
                    <div className="rounded-xl bg-surface-muted/50 p-3"><p className="text-xs text-muted-foreground">Questions</p><p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{session.questionCount}</p></div>
                    <div className="rounded-xl bg-surface-muted/50 p-3"><p className="text-xs text-muted-foreground">Answered</p><p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{answeredTurns.length}</p></div>
                  </div>
                  {session.targetRole ? <Badge variant="accent" className="max-w-full whitespace-normal">{session.targetRole}</Badge> : null}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-primary/15 bg-gradient-to-br p-2 from-accent/55 via-card/90 to-card">
                <CardContent className="">
                  <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary" aria-hidden="true"><Sparkles className="size-5" /></div>
                  <h2 className="mt-3 text-sm font-semibold text-foreground">A focused practice loop</h2>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">One question at a time. Feedback after each answer. Your interview history stays available here.</p>
                  <Link href="/profile" className="mt-3 inline-flex min-h-9 items-center gap-1 rounded-md text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    Review career profile <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </CardContent>
              </Card>
            )}
            {sessionsQuery.loading && !sessionsQuery.data ? <Card><CardContent className="space-y-3 p-4"><Skeleton className="h-5 w-32" /><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /></CardContent></Card> : <RecentInterviewSessions sessions={recentSessions} activeSessionId={session?.id ?? null} onSelect={handleSelectSession} />}
          </aside>
        </div>
      </main>
    </div>
  );
}
