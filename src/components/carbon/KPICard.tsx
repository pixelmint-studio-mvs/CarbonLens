import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useCountUp } from '@/hooks/use-count-up';
import { Badge } from '@/components/ui/Badge';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: number;
  unit?: string;
  decimals?: number;
  trend?: number;
  trendLabel?: string;
  icon?: React.ReactNode;
  className?: string;
}

function KPICard({
  title,
  value,
  unit,
  decimals = 0,
  trend,
  trendLabel,
  icon,
  className,
}: KPICardProps) {
  const animatedValue = useCountUp({ end: value, decimals, duration: 1000 });

  const trendVariant = trend
    ? trend < 0
      ? 'success'
      : trend > 0
      ? 'danger'
      : 'default'
    : undefined;

  const TrendIcon = trend
    ? trend < 0
      ? TrendingDown
      : trend > 0
      ? TrendingUp
      : Minus
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        'bg-cl-surface border border-cl-border rounded-xl p-5',
        'hover:-translate-y-0.5 hover:shadow-lg hover:border-cl-border-strong',
        'transition-all duration-300',
        className
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-cl-text-muted">
          {title}
        </span>
        {icon && (
          <div className="text-cl-accent opacity-60">{icon}</div>
        )}
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-metric-sm text-cl-text">{animatedValue}</span>
        {unit && (
          <span className="text-sm font-medium text-cl-text-secondary">{unit}</span>
        )}
      </div>

      {trend !== undefined && (
        <div className="flex items-center gap-2 mt-3">
          <Badge variant={trendVariant}>
            {TrendIcon && <TrendIcon className="size-3" />}
            {Math.abs(trend).toFixed(1)}%
          </Badge>
          {trendLabel && (
            <span className="text-xs text-cl-text-muted">{trendLabel}</span>
          )}
        </div>
      )}
    </motion.div>
  );
}

export { KPICard };
