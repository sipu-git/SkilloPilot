import { Award, CheckCircle2, CircleX, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ScoreRing } from "@/components/ui/score-ring";
import { MetricCard } from "@/components/shared/metric-card";
import { cn } from "@/lib/utils";
import type { DailyPracticeQuestion, SubmitDailyPracticeData } from "../daily-pratice.types";

type PracticeResult = SubmitDailyPracticeData["submitDailyPractice"];

export function PracticeResults({
  result,
  questions,
}: {
  result: PracticeResult;
  questions: DailyPracticeQuestion[];
}) {
  const questionsById = new Map(questions.map((question) => [question.id, question]));
  const topicCounts = new Map<string, { correct: number; total: number }>();

  for (const answer of result.answers) {
    const counts = topicCounts.get(answer.topic) ?? { correct: 0, total: 0 };
    counts.total += 1;
    if (answer.isCorrect) counts.correct += 1;
    topicCounts.set(answer.topic, counts);
  }

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <CardContent className="flex flex-col items-center gap-6 p-6 text-center sm:flex-row sm:items-center sm:p-8 sm:text-left">
          <ScoreRing value={result.score} caption="daily score" size="lg" label={`Daily score ${result.score}%`} />
          <div className="min-w-0 flex-1">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-primary">
              <Award className="size-4" /> Challenge complete
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {result.score >= 80
                ? "Strong work today."
                : result.score >= 50
                  ? "Good progress today."
                  : "Keep building your fundamentals."}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              You answered {result.correctCount} of {result.questionCount} correctly. Review the explanations below to reinforce each topic.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <MetricCard
          label="Correct answers"
          value={`${result.correctCount}/${result.questionCount}`}
          detail="Questions answered correctly"
          icon={CheckCircle2}
          tone="bg-emerald-100/90 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
        />
        <MetricCard
          label="Topics practiced"
          value={topicCounts.size}
          detail="From your career profile"
          icon={Sparkles}
          tone="bg-violet-100/90 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Topic breakdown</CardTitle>
          <p className="text-sm text-muted-foreground">See where today’s correct answers came from.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...topicCounts.entries()].map(([topic, counts]) => {
            const percent = Math.round((counts.correct / counts.total) * 100);
            const tone = percent >= 80 ? "emerald" : percent >= 50 ? "amber" : "rose";
            return (
              <div key={topic} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-foreground">{topic}</span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {counts.correct}/{counts.total} correct
                  </span>
                </div>
                <Progress value={percent} showValue={false} tone={tone} />
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Answer review</CardTitle>
          <p className="text-sm text-muted-foreground">Use each explanation to strengthen your understanding.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {result.answers.map((answer, index) => {
            const question = questionsById.get(answer.questionId);
            if (!question) return null;
            return (
              <article
                key={answer.questionId}
                className={cn(
                  "rounded-xl border p-4 transition-colors",
                  answer.isCorrect
                    ? "border-emerald-200/75 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20"
                    : "border-rose-200/75 bg-rose-50/40 dark:border-rose-900/60 dark:bg-rose-950/20"
                )}
              >
                <div className="flex items-start gap-3">
                  {answer.isCorrect ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <CircleX className="mt-0.5 size-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        Question {index + 1} · {answer.topic}
                      </p>
                      <Badge variant={answer.isCorrect ? "supported" : "missing"}>
                        {answer.isCorrect ? "Correct" : "Review"}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-sm font-medium leading-6 text-foreground">
                      {question.prompt}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      Correct answer:{" "}
                      <span className="font-medium text-foreground">
                        {question.options[answer.correctOptionIndex]}
                      </span>
                    </p>
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                      {answer.explanation}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
