// ─── DataSourceCard ──────────────────────────────────────────

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import {
  CheckCircle2,
  Loader2,
  AlertCircle,
  Link2,
  ShieldCheck,
} from 'lucide-react';
import type { DataSourceState } from '@/types/data-source';

interface DataSourceCardProps {
  source: DataSourceState;
  compact?: boolean;
  onClick?: () => void;
  className?: string;
}

const statusConfig: Record<
  DataSourceState['status'],
  { label: string; variant: 'success' | 'warning' | 'danger' | 'accent' | 'default'; icon: typeof CheckCircle2 }
> = {
  disconnected: { label: 'Not Connected', variant: 'default', icon: Link2 },
  connecting: { label: 'Connecting...', variant: 'accent', icon: Loader2 },
  connected: { label: 'Connected', variant: 'success', icon: CheckCircle2 },
  syncing: { label: 'Syncing...', variant: 'accent', icon: Loader2 },
  synced: { label: 'Synced', variant: 'success', icon: CheckCircle2 },
  requires_consent: { label: 'Requires Consent', variant: 'warning', icon: ShieldCheck },
  error: { label: 'Error', variant: 'danger', icon: AlertCircle },
};

function getTimeSince(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function DataSourceCard({ source, compact = false, onClick, className }: DataSourceCardProps) {
  const config = statusConfig[source.status];
  const Icon = config.icon;
  const isAnimating = source.status === 'connecting' || source.status === 'syncing';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'bg-cl-surface border border-cl-border rounded-xl p-4',
        'transition-all duration-300',
        onClick && 'cursor-pointer hover:-translate-y-0.5 hover:shadow-lg hover:border-cl-border-strong',
        isAnimating && 'border-cl-accent/30',
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-cl-text truncate">{source.label}</span>
            {isAnimating && (
              <div className="size-2 rounded-full bg-cl-accent animate-pulse" />
            )}
          </div>
          {!compact && (
            <p className="text-xs text-cl-text-muted mb-2">{source.description}</p>
          )}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant={config.variant}>
              <Icon className={cn('size-3', isAnimating && 'animate-spin')} />
              {config.label}
            </Badge>
            {source.lastSyncedAt && (
              <span className="text-[10px] text-cl-text-muted">
                Last synced {getTimeSince(source.lastSyncedAt)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Demo indicator */}
      {source.hasData && !compact && (
        <div className="mt-3 pt-2 border-t border-cl-border-subtle">
          <span className="text-[10px] font-medium uppercase tracking-wider text-cl-text-muted opacity-60">
            Simulated API Data
          </span>
        </div>
      )}
    </motion.div>
  );
}

export { DataSourceCard };
