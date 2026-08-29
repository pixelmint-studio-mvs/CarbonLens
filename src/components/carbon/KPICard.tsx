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
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'bg-cl-surface border border-cl-border rounded-[2px] p-5 shadow-xs',
        'hover:border-cl-text/30 transition-colors',
        className
      )}
    >
      <div className="flex items-start justify-between mb-2.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-cl-text-muted">
          {title}
        </span>
        {icon && (
          <div className="text-cl-accent opacity-70">{icon}</div>
        )}
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold text-cl-text font-mono">{animatedValue}</span>
        {unit && (
          <span className="text-xs font-semibold text-cl-text-muted">{unit}</span>
        )}
      </div>

      {trend !== undefined && (
        <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-cl-border/50">
          <Badge variant={trendVariant} className="text-[10px]">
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
