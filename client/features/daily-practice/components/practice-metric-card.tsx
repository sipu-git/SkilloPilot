import { MetricCard, type MetricCardProps } from "@/components/shared/metric-card";
import { Progress } from "@/components/ui/progress";
import { ScoreRing } from "@/components/ui/score-ring";

export function PracticeMetricCard(props: MetricCardProps) {
  return <MetricCard {...props} />;
}

export function PracticeProgressBar({ value, label }: { value: number; label: string }) {
  return <Progress value={value} label={label} />;
}

export function PracticeScoreRing({
  score,
  caption,
  size = "large",
}: {
  score: number;
  caption: string;
  size?: "small" | "large";
}) {
  return (
    <ScoreRing
      value={score}
      caption={caption}
      label={`${Math.round(score)} percent ${caption}`}
      size={size === "large" ? "lg" : "sm"}
    />
  );
}
