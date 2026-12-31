import { ArrowRight, CheckCircle2, CircleHelp, LoaderCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { MockInterviewTurn } from "../mock-interview.types";

export function InterviewQuestionCard({
  turn,
  total,
  answer,
  submitting,
  onAnswerChange,
  onSubmit,
}: {
  turn: MockInterviewTurn;
  total: number;
  answer: string;
  submitting: boolean;
  onAnswerChange: (value: string) => void;
  onSubmit: () => void;
}) {
  const progress = Math.round(((turn.position - 1) / Math.max(total, 1)) * 100);

  return (
    <Card className="overflow-hidden shadow-[0_18px_55px_rgba(18,32,56,0.08)]">
      <CardHeader className="gap-4 border-b border-border/70 bg-gradient-to-br from-accent/45 via-card/80 to-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <CircleHelp className="size-4" aria-hidden="true" />
            <span>Question {turn.position} of {total}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{turn.topic}</Badge>
            <Badge variant={turn.difficulty === "HARD" ? "missing" : turn.difficulty === "MEDIUM" ? "partial" : "supported"}>
              {turn.difficulty.toLowerCase()}
            </Badge>
            {turn.isFollowUp ? <Badge variant="accent">Follow-up</Badge> : null}
          </div>
        </div>
        <div aria-label={`Interview progress: ${turn.position - 1} of ${total} answered`} className="space-y-2">
          <div className="h-2 overflow-hidden rounded-full bg-surface-muted" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={turn.position - 1}>
            <div className="h-full rounded-full bg-gradient-to-r from-primary via-teal-400 to-sky-400 transition-[width] duration-500" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-muted-foreground">{turn.position - 1} answered · {total - turn.position + 1} remaining</p>
        </div>
        <div>
          <CardTitle className="max-w-3xl text-xl leading-8 sm:text-2xl sm:leading-9">{turn.question}</CardTitle>
          <CardDescription className="mt-2">Take a moment to organize your thoughts. Submit when you’re ready for feedback.</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-5 sm:p-6">
        <div className="space-y-2">
          <label htmlFor={`answer-${turn.id}`} className="text-sm font-medium text-foreground">Your answer</label>
          <Textarea
            id={`answer-${turn.id}`}
            value={answer}
            onChange={(event) => onAnswerChange(event.target.value)}
            placeholder="Write the answer as if you were speaking with the interviewer…"
            aria-describedby={`answer-help-${turn.id}`}
            maxLength={8_000}
            className="min-h-40 resize-y leading-6"
            disabled={submitting}
          />
          <p id={`answer-help-${turn.id}`} className="flex justify-between gap-3 text-xs text-muted-foreground">
            <span>Be specific about your approach and decisions.</span>
            <span aria-live="polite">{answer.length.toLocaleString()} / 8,000</span>
          </p>
        </div>
        <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted-foreground">Feedback is based on the question, job description, and your saved resume context.</p>
          <Button type="button" onClick={onSubmit} disabled={answer.trim().length < 5 || submitting} className="min-h-11 sm:min-w-48">
            {submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}
            {submitting ? "Reviewing answer…" : "Submit answer"}
            {!submitting ? <ArrowRight aria-hidden="true" /> : null}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function InterviewFeedbackCard({ turn, className }: { turn: MockInterviewTurn; className?: string }) {
  if (!turn.feedback || turn.score === null) return null;

  return (
    <Card className={cn("border-primary/20 bg-gradient-to-br from-accent/55 via-card/90 to-card", className)} role="status" aria-live="polite">
      <CardHeader className="flex-row items-start justify-between gap-4 pb-3">
        <div>
          <CardTitle className="text-base">Feedback for question {turn.position}</CardTitle>
          <CardDescription className="mt-1">A score of 5 is the strongest response for this question.</CardDescription>
        </div>
        <div className="grid size-14 shrink-0 place-items-center rounded-full border-4 border-primary/20 bg-background text-center">
          <span className="font-display text-lg font-semibold tabular-nums text-foreground">{turn.score}<span className="text-xs text-muted-foreground">/5</span></span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-6 text-foreground">{turn.feedback}</p>
        {turn.rubric?.length ? (
          <ul className="grid gap-2 sm:grid-cols-2" aria-label="Scoring rubric">
            {turn.rubric.map((item) => (
              <li key={item.criterion} className="rounded-xl border border-border/75 bg-surface/75 p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-foreground">{item.criterion}</span>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-primary">{item.score}/5</span>
                </div>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.feedback}</p>
              </li>
            ))}
          </ul>
        ) : null}
        {turn.communicationScore !== null ? (
          <section className="rounded-xl border border-primary/15 bg-accent/35 p-4" aria-label="Speaking communication feedback">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-foreground">Speaking feedback</h4>
              <Badge variant="accent">{turn.communicationScore}/100</Badge>
            </div>
            {turn.communicationFeedback ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{turn.communicationFeedback}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2">
              {turn.wordsPerMinute !== null ? <Badge variant="outline">{turn.wordsPerMinute} words/min</Badge> : null}
              {turn.fillerWordCount !== null ? <Badge variant="outline">{turn.fillerWordCount} filler words</Badge> : null}
              {turn.pauseCount !== null ? <Badge variant="outline">{turn.pauseCount} pauses</Badge> : null}
            </div>
          </section>
        ) : null}
      </CardContent>
    </Card>
  );
}
