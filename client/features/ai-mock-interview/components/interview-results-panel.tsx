import { Award, CheckCircle2, Mic2, RotateCcw, Type } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { MockInterviewSession } from "../mock-interview.types";
import { InterviewFeedbackCard } from "./interview-question-card";

export function InterviewResultsPanel({
  session,
  onStartAnother,
}: {
  session: MockInterviewSession;
  onStartAnother: () => void;
}) {
  const score = session.overallScore ?? 0;

  return (
    <section className="space-y-5" aria-labelledby="interview-results-title">
      <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-card/90 to-accent/35">
        <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="accent"><CheckCircle2 className="size-3.5" aria-hidden="true" /> Interview complete</Badge>
              <Badge variant="outline">{session.mode === "VOICE" ? <Mic2 className="size-3.5" aria-hidden="true" /> : <Type className="size-3.5" aria-hidden="true" />}{session.mode === "VOICE" ? "Voice practice" : "Text practice"}</Badge>
            </div>
            <h2 id="interview-results-title" className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Your practice review</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              {session.targetRole ? `Prepared for ${session.targetRole}. ` : ""}
              Review each answer and use the rubric feedback to plan your next practice.
            </p>
          </div>
          <div className="grid min-w-52 gap-2 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card/80 p-3">
              <div className="grid size-12 shrink-0 place-items-center rounded-full border-4 border-primary/20 border-t-primary" aria-label={`Answer score ${score} percent`}>
                <span className="text-sm font-semibold tabular-nums text-foreground">{score}</span>
              </div>
              <div><p className="text-xs font-semibold text-foreground">Answer score</p><p className="text-[11px] text-muted-foreground">out of 100</p></div>
            </div>
            {session.mode === "VOICE" ? <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card/80 p-3">
              <div className="grid size-12 shrink-0 place-items-center rounded-full border-4 border-teal-500/20 border-t-teal-500" aria-label={`Communication score ${session.communicationScore ?? 0} percent`}>
                <span className="text-sm font-semibold tabular-nums text-foreground">{session.communicationScore ?? "—"}</span>
              </div>
              <div><p className="text-xs font-semibold text-foreground">Communication</p><p className="text-[11px] text-muted-foreground">out of 100</p></div>
            </div> : null}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">Answer-by-answer review</h3>
          <p className="mt-1 text-sm text-muted-foreground">Your answers remain available in this session.</p>
        </div>
        <Button type="button" variant="outline" onClick={onStartAnother}>
          <RotateCcw aria-hidden="true" /> Start another
        </Button>
      </div>

      <div className="space-y-4">
        {session.turns.map((turn) => (
          <article key={turn.id} className="space-y-3">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">Question {turn.position}</Badge>
                  <Badge variant="secondary">{turn.topic}</Badge>
                  {turn.score !== null ? <Badge variant="accent">{turn.score}/5</Badge> : null}
                </div>
                <CardTitle className="pt-2 text-base leading-7">{turn.question}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{turn.candidateAnswer || "No answer saved."}</p>
                {session.mode === "VOICE" && turn.communicationScore !== null ? (
                  <div className="mt-4 rounded-xl border border-primary/15 bg-accent/35 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-foreground">Speaking feedback</p>
                      <Badge variant="accent">{turn.communicationScore}/100</Badge>
                    </div>
                    {turn.communicationFeedback ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{turn.communicationFeedback}</p> : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {turn.wordsPerMinute !== null ? <Badge variant="outline">{turn.wordsPerMinute} words/min</Badge> : null}
                      {turn.fillerWordCount !== null ? <Badge variant="outline">{turn.fillerWordCount} filler words</Badge> : null}
                      {turn.pauseCount !== null ? <Badge variant="outline">{turn.pauseCount} pauses</Badge> : null}
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>
            <InterviewFeedbackCard turn={turn} />
          </article>
        ))}
      </div>
      <Card className="border-dashed bg-card/65">
        <CardHeader className="flex-row items-center gap-3 space-y-0">
          <div className="grid size-10 place-items-center rounded-xl bg-accent text-primary" aria-hidden="true"><Award className="size-5" /></div>
          <div><CardTitle className="text-sm">Keep the learning loop going</CardTitle><CardDescription className="mt-1">Practice the improvements above, then run another interview.</CardDescription></div>
        </CardHeader>
      </Card>
    </section>
  );
}
