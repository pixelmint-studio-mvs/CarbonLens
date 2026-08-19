// ─── Carbon Score Detailed ───────────────────────────────────

import { cn } from '@/lib/utils';
import { useCountUp } from '@/hooks/use-count-up';
import { Progress } from '@/components/ui/Progress';
import type { CarbonScoreBreakdown } from '@/types/carbon';

interface CarbonScoreDetailedProps {
  score: CarbonScoreBreakdown;
  className?: string;
}

function CarbonScoreDetailed({ score, className }: CarbonScoreDetailedProps) {
  const animatedScore = useCountUp({ end: score.overall, duration: 1200 });

  const subScores = [
    { label: 'Transportation', value: score.transport, max: 25, variant: 'accent' as const },
    { label: 'Energy', value: score.energy, max: 25, variant: 'accent' as const },
    { label: 'Waste', value: score.waste, max: 25, variant: 'accent' as const },
    { label: 'Action Consistency', value: score.actionConsistency, max: 25, variant: 'accent' as const },
  ];

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {/* Main score */}
      <div className="flex flex-col items-center gap-2">
        <div className="relative size-32">
          <svg viewBox="0 0 120 120" className="size-full -rotate-90">
            {/* Background circle */}
            <circle
              cx="60" cy="60" r="52"
              fill="none"
              stroke="var(--color-cl-surface-elevated)"
              strokeWidth="8"
            />
            {/* Score arc */}
            <circle
              cx="60" cy="60" r="52"
              fill="none"
              stroke="var(--color-cl-accent)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${(score.overall / 100) * 326.7} 326.7`}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-cl-text">{animatedScore}</span>
            <span className="text-xs text-cl-text-muted">/100</span>
          </div>
        </div>
        <span className="text-sm font-semibold text-cl-text-secondary">{score.label}</span>
      </div>

      {/* Sub-scores */}
      <div className="flex flex-col gap-3">
        {subScores.map((sub) => (
          <div key={sub.label} className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-cl-text-secondary">{sub.label}</span>
              <span className="text-xs font-bold text-cl-text">{sub.value}/{sub.max}</span>
            </div>
            <Progress value={sub.value} max={sub.max} size="sm" variant={sub.variant} />
          </div>
        ))}
      </div>
    </div>
  );
}

export { CarbonScoreDetailed };
