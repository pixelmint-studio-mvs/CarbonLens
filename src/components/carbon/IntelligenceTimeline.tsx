// ─── Intelligence Timeline ───────────────────────────────────

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { CheckCircle2, Info, AlertCircle, RefreshCw } from 'lucide-react';
import type { SyncEvent } from '@/types/data-source';

interface IntelligenceTimelineProps {
  events: SyncEvent[];
  maxItems?: number;
  className?: string;
}

const typeIcons = {
  info: Info,
  success: CheckCircle2,
  error: AlertCircle,
  sync: RefreshCw,
};

const typeColors = {
  info: 'text-cl-info',
  success: 'text-cl-success',
  error: 'text-cl-danger',
  sync: 'text-cl-accent',
};

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function IntelligenceTimeline({ events, maxItems = 8, className }: IntelligenceTimelineProps) {
  const displayed = events.slice(0, maxItems);

  return (
    <div className={cn('flex flex-col gap-0', className)}>
      {displayed.map((event, i) => {
        const Icon = typeIcons[event.type];
        const color = typeColors[event.type];

        return (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className="flex items-start gap-3 py-2.5 relative"
          >
            {/* Connecting line */}
            {i < displayed.length - 1 && (
              <div className="absolute left-[11px] top-[26px] w-px h-[calc(100%-14px)] bg-cl-border-subtle" />
            )}

            <Icon className={cn('size-[22px] shrink-0 mt-px', color)} />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-cl-text leading-relaxed">{event.message}</p>
            </div>
            <span className="text-[10px] text-cl-text-muted tabular-nums shrink-0">
              {formatTime(event.timestamp)}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

export { IntelligenceTimeline };
