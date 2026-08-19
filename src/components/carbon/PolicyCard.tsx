// ─── Policy Card ─────────────────────────────────────────────

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { ShieldAlert, ShieldCheck, TrendingDown, ArrowRight } from 'lucide-react';
import type { PolicyStatus } from '@/types/policy';

interface PolicyCardProps {
  status: PolicyStatus;
  className?: string;
}

const impactColors: Record<string, { bg: string; text: string; badge: 'success' | 'warning' | 'danger' | 'accent' }> = {
  low: { bg: 'bg-cl-success-soft', text: 'text-cl-success', badge: 'success' },
  moderate: { bg: 'bg-cl-warning-soft', text: 'text-cl-warning', badge: 'warning' },
  high: { bg: 'bg-cl-danger-soft', text: 'text-cl-danger', badge: 'danger' },
  critical: { bg: 'bg-cl-danger-soft', text: 'text-cl-danger', badge: 'danger' },
};

function PolicyCard({ status, className }: PolicyCardProps) {
  const colors = impactColors[status.impactLevel];
  const hasIncentives = status.incentives.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'bg-cl-surface border border-cl-border rounded-xl overflow-hidden',
        className
      )}
    >
      {/* Header */}
      <div className={cn('px-5 py-4 flex items-center justify-between', colors.bg)}>
        <div className="flex items-center gap-2">
          {status.impactLevel === 'low' ? (
            <ShieldCheck className={cn('size-5', colors.text)} />
          ) : (
            <ShieldAlert className={cn('size-5', colors.text)} />
          )}
          <span className={cn('text-sm font-bold uppercase tracking-wider', colors.text)}>
            {status.impactLevel} Impact
          </span>
        </div>
        <Badge variant={colors.badge}>
          {status.totalCo2e.toFixed(0)} kg CO₂e
        </Badge>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col gap-4">
        {/* Penalty section */}
        {status.penalty && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-cl-text-muted uppercase tracking-wider">
                Simulated Environmental Contribution
              </span>
              <span className="text-lg font-bold text-cl-text">
                ₹{status.penalty.amount.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-2 text-cl-success">
              <TrendingDown className="size-3.5" />
              <span className="text-xs font-medium">
                Potential reduction: ₹{status.penalty.reductionPotential.toLocaleString()}
              </span>
            </div>
          </div>
        )}

        {/* Incentives */}
        {hasIncentives && (
          <div className="flex flex-col gap-2">
            <span className="text-xs text-cl-text-muted uppercase tracking-wider">
              Simulated Benefits
            </span>
            <div className="flex flex-wrap gap-1.5">
              {status.incentives.map((inc) => (
                <Badge key={inc.id} variant="success">✓ {inc.label}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Reduction actions */}
        {status.reductionActions.length > 0 && (
          <div className="flex flex-col gap-2 pt-2 border-t border-cl-border-subtle">
            <span className="text-xs text-cl-text-muted uppercase tracking-wider">
              Reduce → Save
            </span>
            {status.reductionActions.slice(0, 2).map((action, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <ArrowRight className="size-3 text-cl-accent shrink-0" />
                <span className="text-cl-text-secondary">{action.action}</span>
              </div>
            ))}
          </div>
        )}

        {/* Disclaimer */}
        <div className="pt-2 border-t border-cl-border-subtle">
          <p className="text-[10px] text-cl-text-muted opacity-60 leading-relaxed">
            Hackathon Demonstration — Policy values are simulated and not official government penalties.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export { PolicyCard };
