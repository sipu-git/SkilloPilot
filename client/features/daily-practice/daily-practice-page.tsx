"use client";

import { useEffect, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { ArrowRight, BookOpenCheck, CalendarDays, CircleHelp, RotateCcw, Sparkles, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScoreRing } from "@/components/ui/score-ring";
import { Skeleton } from "@/components/ui/skeleton";
import { parseApolloError } from "@/lib/graphql-errors";
import {
  START_DAILY_PRACTICE,
  SUBMIT_DAILY_PRACTICE,
} from "./daily-practice.graphql";
import type {
  DailyPracticeSession,
  StartDailyPracticeData,
  StartDailyPracticeVariables,
  SubmitDailyPracticeData,
  SubmitDailyPracticeVariables,
} from "./daily-pratice.types";
import { PracticeMetricCard, PracticeProgressBar } from "./components/practice-metric-card";
import { PracticeQuestionCard } from "./components/practice-question-card";
import { PracticeResults } from "./components/practice-results";

function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

function friendlyDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(date);
}

function CompletedSession({ session }: { session: DailyPracticeSession }) {
  const score = session.score ?? 0;
  return (
    <Card>
      <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-primary">
            <BookOpenCheck className="size-4" /> Today’s challenge complete
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">You’ve completed today’s practice.</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Your score is saved. Come back tomorrow for a fresh set based on your career profile.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {session.topics.map((topic) => (
              <Badge key={topic} variant="outline">{topic}</Badge>
            ))}
          </div>
        </div>
        <ScoreRing value={score} caption="score saved" size="md" label={`Saved score ${score}%`} />
      </CardContent>
    </Card>
  );
}

export function DailyPracticePage() {
  const [session, setSession] = useState<DailyPracticeSession | null>(null);
  const [result, setResult] = useState<SubmitDailyPracticeData["submitDailyPractice"] | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [startDailyPractice, { loading: starting }] = useMutation<StartDailyPracticeData, StartDailyPracticeVariables>(START_DAILY_PRACTICE);
  const [submitDailyPractice, { loading: submitting }] = useMutation<SubmitDailyPracticeData, SubmitDailyPracticeVariables>(SUBMIT_DAILY_PRACTICE);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      setError(null);
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

      try {
        for (let attempt = 0; attempt < 20 && active; attempt += 1) {
          const response = await startDailyPractice({ variables: { timezone } });
          const nextSession = response.data?.startDailyPractice;
          if (!nextSession) throw new Error("The server did not return today’s practice session.");
          if (nextSession.status !== "PENDING") {
            if (active) setSession(nextSession);
            return;
          }
          await wait(1_500);
        }

        if (active) setError("Today’s practice is still being prepared. Try loading it again in a moment.");
      } catch (requestError) {
        if (active) setError(parseApolloError(requestError, "Could not load today’s practice.").message);
      }
    }

    void loadSession();
    return () => { active = false; };
  }, [reloadKey, startDailyPractice]);

  async function submitAnswers() {
    if (!session || session.questions.length === 0) return;
    setError(null);

    try {
      const response = await submitDailyPractice({
        variables: {
          sessionId: session.id,
          answers: session.questions.map((question) => ({
            questionId: question.id,
            selectedOptionIndex: answers[question.id],
          })),
        },
      });
      const submitted = response.data?.submitDailyPractice;
      if (!submitted) throw new Error("The server did not return your score.");
      setResult(submitted);
      setSession((current) => current
        ? { ...current, score: submitted.score, completedAt: submitted.completedAt }
        : current);
    } catch (requestError) {
      setError(parseApolloError(requestError, "Could not submit your answers.").message);
    }
  }

  if (!session && (starting || !error)) {
    return (
      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-7 sm:px-6 sm:py-9 lg:px-8" aria-label="Preparing daily practice">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-10 w-[min(32rem,90%)]" />
        <Skeleton className="h-5 w-[min(38rem,95%)]" />
        <div className="grid gap-3 sm:grid-cols-3">{[1, 2, 3].map((item) => <Skeleton key={item} className="h-28 rounded-2xl" />)}</div>
        <Skeleton className="h-[26rem] rounded-2xl" />
      </main>
    );
  }

  if (error && !session) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <Card><CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div><h1 className="font-display text-xl font-semibold text-foreground">Daily practice didn’t load</h1><p className="mt-1 text-sm text-muted-foreground">{error}</p></div>
          <Button variant="outline" onClick={() => setReloadKey((key) => key + 1)}><RotateCcw /> Try again</Button>
        </CardContent></Card>
      </main>
    );
  }

  if (!session) return null;

  const questions = [...session.questions].sort((a, b) => a.position - b.position);
  const currentQuestion = questions[activeIndex];
  const answeredCount = Object.keys(answers).length;
  const isComplete = Boolean(session.completedAt);

  return (
    <div className="mx-auto h-full w-full max-w-6xl overflow-y-auto scrollbar-hidden space-y-6 py-7 pb-10 sm:py-9">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            <Sparkles className="size-4" /> Daily career practice
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Build skill momentum, one day at a time.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">A short, profile-based challenge to keep your role skills sharp.</p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-border bg-card/80 px-3 py-2 text-xs text-muted-foreground sm:self-auto">
          <CalendarDays className="size-4 text-primary" /> {friendlyDate(session.localDate)}
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Today’s practice overview">
        <PracticeMetricCard label="Questions" value={questions.length} detail="In today’s challenge" icon={CircleHelp} tone="bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300" />
        <PracticeMetricCard label="Focus topics" value={session.topics.length} detail="Selected from your profile" icon={Target} tone="bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300" />
        <PracticeMetricCard label={isComplete ? "Your score" : "Your progress"} value={isComplete ? `${session.score ?? 0}%` : `${answeredCount}/${questions.length}`} detail={isComplete ? "Saved for today" : "Answered so far"} icon={isComplete ? Sparkles : BookOpenCheck} tone="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          {result ? (
            <PracticeResults result={result} questions={questions} />
          ) : isComplete ? (
            <CompletedSession session={session} />
          ) : currentQuestion ? (
            <>
              {error ? <p className="mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert">{error}</p> : null}
              <PracticeQuestionCard
                question={currentQuestion}
                index={activeIndex}
                total={questions.length}
                selectedOption={answers[currentQuestion.id]}
                answeredCount={answeredCount}
                answeredMap={answers}
                questionIds={questions.map((item) => item.id)}
                submitting={submitting}
                onSelect={(optionIndex) => setAnswers((current) => ({ ...current, [currentQuestion.id]: optionIndex }))}
                onJump={(nextIndex) => setActiveIndex(nextIndex)}
                onPrevious={() => setActiveIndex((index) => Math.max(0, index - 1))}
                onNext={() => setActiveIndex((index) => Math.min(questions.length - 1, index + 1))}
                onSubmit={() => void submitAnswers()}
              />
            </>
          ) : (
            <Card><CardContent className="p-6 text-sm text-muted-foreground">This session has no questions. Try reloading today’s practice.</CardContent></Card>
          )}
        </div>

        <aside className="space-y-4">
          <Card className="bg-card/85">
            <CardContent className="space-y-5 p-5">
              <div>
                <p className="text-sm font-semibold text-foreground">Session progress</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">Your answers update this progress as you move through the challenge.</p>
              </div>
              <PracticeProgressBar
                value={isComplete ? 100 : Math.round((answeredCount / Math.max(questions.length, 1)) * 100)}
                label={isComplete ? "Completed" : "Questions answered"}
              />
              <div className="space-y-2 border-t border-border/70 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Today’s focus</p>
                {session.topics.map((topic, index) => (
                  <div key={topic} className="flex items-center gap-2 text-sm text-foreground">
                    <span className="grid size-5 place-items-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">{index + 1}</span>
                    <span className="truncate">{topic}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className="border-primary/15 bg-gradient-to-br from-primary/5 via-card/90 to-accent/30">
            <CardContent className="p-5">
              <div className="inline-flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground"><Target className="size-4" /></div>
              <h2 className="mt-3 text-sm font-semibold text-foreground">Small practice adds up</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">Review the explanations after submitting. Tomorrow’s topics can revisit skills you haven’t practiced recently.</p>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">Personalized from your profile <ArrowRight className="size-3.5" /></div>
            </CardContent>
          </Card>
        </aside>
      </section>
    </div>
  );
}
