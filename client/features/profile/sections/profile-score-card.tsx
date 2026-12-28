export function ProfileScoreCard({ score }: { score: number }) {
  const value = Math.max(0, Math.min(100, Math.round(score)));
  const angle = value * 3.6;
  const ringStyle = {
    background: `conic-gradient(from -90deg, var(--profile-score-start) 0deg, var(--profile-score-end) ${angle}deg, var(--border) ${angle}deg 360deg)`,
    mask: "radial-gradient(farthest-side, transparent calc(100% - 11px), #000 calc(100% - 10px))",
    WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 11px), #000 calc(100% - 10px))",
  };

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-transparent p-3 sm:gap-4 sm:p-4">
      <div
        role="progressbar"
        aria-label="Profile completeness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        className="relative grid size-[88px] shrink-0 place-items-center rounded-full bg-transparent"
      >
        <span aria-hidden="true" className="absolute inset-0 rounded-full" style={ringStyle} />
        <div aria-hidden="true" className="relative grid place-content-center rounded-full bg-transparent text-center">
          <strong className="font-display text-xl leading-none text-foreground">{value}%</strong>
        </div>
      </div>
     
    </div>
  );
}
