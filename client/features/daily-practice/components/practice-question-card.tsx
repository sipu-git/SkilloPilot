import { Check, ChevronLeft, ChevronRight, CircleHelp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { DailyPracticeQuestion } from "../daily-pratice.types";

const difficultyVariant = {
  EASY: "supported",
  MEDIUM: "partial",
  HARD: "missing",
} as const;

export function PracticeQuestionCard({
  question,
  index,
  total,
  selectedOption,
  answeredCount,
  answeredMap,
  questionIds,
  submitting,
  onSelect,
  onJump,
  onPrevious,
  onNext,
  onSubmit,
}: {
  question: DailyPracticeQuestion;
  index: number;
  total: number;
  selectedOption?: number;
  answeredCount: number;
  answeredMap?: Record<string, number>;
  questionIds?: string[];
  submitting: boolean;
  onSelect: (optionIndex: number) => void;
  onJump?: (nextIndex: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: () => void;
}) {
  const isLast = index === total - 1;
  const allAnswered = answeredCount === total;

  return (
    <Card className="overflow-hidden shadow-[0_14px_48px_rgba(18,32,56,0.07)] dark:shadow-[0_18px_52px_rgba(0,0,0,0.3)]">
      <CardHeader className="gap-4 border-b border-border/70 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <CircleHelp className="size-4" />
            <span>
              Question {index + 1} <span className="font-normal text-muted-foreground">of {total}</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{question.topic}</Badge>
            <Badge variant={difficultyVariant[question.difficulty]} className="capitalize">
              {question.difficulty.toLowerCase()}
            </Badge>
          </div>
        </div>

        <Progress
          value={(answeredCount / Math.max(total, 1)) * 100}
          label={`${answeredCount} of ${total} answered`}
        />

        {onJump && questionIds && questionIds.length > 1 ? (
          <nav aria-label="Jump to question" className="flex flex-wrap items-center gap-1.5 pt-1">
            {questionIds.map((qId, qIndex) => {
              const isCurrent = qIndex === index;
              const isAnswered = answeredMap?.[qId] !== undefined;
              return (
                <button
                  key={qId}
                  type="button"
                  onClick={() => onJump(qIndex)}
                  aria-current={isCurrent ? "step" : undefined}
                  aria-label={`Question ${qIndex + 1}${isAnswered ? " (answered)" : ""}`}
                  className={cn(
                    "inline-flex size-8 items-center justify-center rounded-lg border text-xs font-semibold tabular-nums transition-all cursor-pointer",
                    isCurrent
                      ? "border-primary bg-primary text-primary-foreground shadow-xs scale-105"
                      : isAnswered
                        ? "border-primary/35 bg-accent text-accent-foreground hover:border-primary/60"
                        : "border-border bg-surface/65 text-muted-foreground hover:border-primary/35 hover:text-foreground"
                  )}
                >
                  {qIndex + 1}
                </button>
              );
            })}
          </nav>
        ) : null}

        <CardTitle className="max-w-3xl pt-1 text-xl leading-8 sm:text-2xl sm:leading-9">
          {question.prompt}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 p-4 sm:p-6">
        {question.options.map((option, optionIndex) => {
          const isSelected = selectedOption === optionIndex;
          return (
            <button
              key={`${question.id}-${optionIndex}`}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(optionIndex)}
              className={cn(
                "group flex w-full items-start gap-3 rounded-xl border px-3.5 py-3.5 text-left text-sm leading-6 transition-all duration-150 cursor-pointer sm:px-4",
                isSelected
                  ? "border-primary bg-accent/75 text-foreground shadow-xs ring-2 ring-primary/15"
                  : "border-border/85 bg-surface/70 text-foreground hover:-translate-y-[1px] hover:border-primary/40 hover:bg-surface-subtle/90"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border text-xs font-semibold transition-colors",
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground group-hover:border-primary/50 group-hover:text-foreground"
                )}
              >
                {isSelected ? <Check className="size-3.5" /> : String.fromCharCode(65 + optionIndex)}
              </span>
              <span className="pt-px">{option}</span>
            </button>
          );
        })}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
          <Button variant="outline" onClick={onPrevious} disabled={index === 0}>
            <ChevronLeft /> Previous
          </Button>
          {isLast ? (
            <Button onClick={onSubmit} disabled={!allAnswered || submitting}>
              {submitting ? "Scoring answers…" : "Submit daily challenge"}
              {!submitting ? <Check /> : null}
            </Button>
          ) : (
            <Button onClick={onNext}>
              Next question <ChevronRight />
            </Button>
          )}
        </div>
        {!allAnswered ? (
          <p className="text-right text-xs text-muted-foreground">
            Answer all {total} questions to submit your challenge.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
