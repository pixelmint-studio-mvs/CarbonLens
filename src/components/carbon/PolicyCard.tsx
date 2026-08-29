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
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'bg-cl-surface border border-cl-border rounded-[2px] overflow-hidden shadow-xs',
        className
      )}
    >
      {/* Header */}
      <div className={cn('px-5 py-3.5 flex items-center justify-between border-b border-cl-border', colors.bg)}>
        <div className="flex items-center gap-2">
          {status.impactLevel === 'low' ? (
            <ShieldCheck className={cn('size-4.5', colors.text)} />
          ) : (
            <ShieldAlert className={cn('size-4.5', colors.text)} />
          )}
          <span className={cn('text-xs font-bold uppercase tracking-wider', colors.text)}>
            {status.impactLevel} Impact
          </span>
        </div>
        <Badge variant={colors.badge} className="text-[10px]">
          {status.totalCo2e.toFixed(0)} kg CO₂e
        </Badge>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col gap-4">
        {/* Penalty section */}
        {status.penalty && (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">
                Simulated Environmental Contribution
              </span>
              <span className="text-base font-bold text-cl-text font-mono">
                ₹{status.penalty.amount.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-cl-success">
              <TrendingDown className="size-3.5" />
              <span className="text-xs font-semibold">
                Potential reduction: ₹{status.penalty.reductionPotential.toLocaleString()}
              </span>
            </div>
          </div>
        )}

        {/* Incentives */}
        {hasIncentives && (
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">
              Simulated Benefits
            </span>
            <div className="flex flex-wrap gap-1.5">
              {status.incentives.map((inc) => (
                <Badge key={inc.id} variant="success" className="text-[10px]">✓ {inc.label}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Reduction actions */}
        {status.reductionActions.length > 0 && (
          <div className="flex flex-col gap-1.5 pt-2 border-t border-cl-border">
            <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">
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
        <div className="pt-2 border-t border-cl-border">
          <p className="text-[10px] text-cl-text-muted opacity-60 leading-relaxed">
            Policy values are simulated for demonstration purposes.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export { PolicyCard };
