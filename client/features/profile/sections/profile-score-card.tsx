import { ScoreRing } from "@/components/ui/score-ring";

export function ProfileScoreCard({ score }: { score: number }) {
  const value = Math.max(0, Math.min(100, Math.round(score)));
  const statusLabel =
    value >= 85
      ? "Ready for great matches"
      : value >= 55
        ? "Looking strong"
        : "Keep adding details";

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border/75 bg-card/80 p-3.5 backdrop-blur-md sm:p-4">
      <ScoreRing value={value} size="sm" label="Profile completeness" />
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Profile strength
        </p>
        <p className="mt-0.5 text-sm font-semibold text-foreground">{statusLabel}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Used to tailor daily practice and chat answers.
        </p>
      </div>
    </div>
  );
}
