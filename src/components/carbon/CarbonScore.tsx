import { motion } from 'framer-motion';
import { useCountUp } from '@/hooks/use-count-up';
import { cn } from '@/lib/utils';

interface CarbonScoreProps {
  score: number;
  label: string;
  className?: string;
}

function CarbonScore({ score, label, className }: CarbonScoreProps) {
  const animatedScore = useCountUp({ end: score, duration: 1200 });
  const circumference = 2 * Math.PI * 54;
  const dashoffset = circumference - (score / 100) * circumference;

  const getColor = (s: number) => {
    if (s >= 80) return 'var(--color-cl-success)';
    if (s >= 60) return 'var(--color-cl-accent)';
    if (s >= 40) return 'var(--color-cl-warning)';
    return 'var(--color-cl-danger)';
  };

  return (
    <div className={cn('flex flex-col items-center gap-3', className)}>
      <div className="relative size-36">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90">
          {/* Background ring */}
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="var(--color-cl-surface-elevated)"
            strokeWidth="8"
          />
          {/* Score ring */}
          <motion.circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke={getColor(score)}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashoffset }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
          />
        </svg>

        {/* Center value */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-cl-text font-mono">{animatedScore}</span>
          <span className="text-xs font-medium text-cl-text-muted">/100</span>
        </div>
      </div>

      <div className="text-center">
        <span
          className="text-xs font-bold px-3 py-1 rounded-[2px] border"
          style={{
            color: getColor(score),
            borderColor: `color-mix(in oklch, ${getColor(score)} 30%, transparent)`,
            backgroundColor: `color-mix(in oklch, ${getColor(score)} 12%, transparent)`,
          }}
        >
          {label}
        </span>
      </div>
    </div>
  );
}

export { CarbonScore };
