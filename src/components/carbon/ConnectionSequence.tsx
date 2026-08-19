// ─── Connection Sequence ─────────────────────────────────────
// Animated multi-step data synchronization flow.

import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Loader2, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DataSourceState } from '@/types/data-source';

interface ConnectionSequenceProps {
  sources: DataSourceState[];
  className?: string;
}

const sourceSteps: Record<string, string[]> = {
  identity: ['Verifying identity', 'Consent authorized'],
  parivahan: ['Authenticating', 'Retrieving vehicle information', 'PUC verified', 'FC verified'],
  electricity: ['Connecting', 'Retrieving consumption data', 'Data received'],
  gas: ['Connecting', 'Retrieving consumption data', 'Data received'],
};

function getStepState(sourceStatus: DataSourceState['status'], stepIndex: number, totalSteps: number) {
  if (sourceStatus === 'synced' || sourceStatus === 'connected') return 'completed';
  if (sourceStatus === 'connecting' || sourceStatus === 'syncing') {
    // Simulate progressive steps
    if (stepIndex < totalSteps - 1) return 'completed';
    return 'in_progress';
  }
  return 'pending';
}

function ConnectionSequence({ sources, className }: ConnectionSequenceProps) {
  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {sources.map((source) => {
        const steps = sourceSteps[source.type] || [];
        const isDone = source.status === 'synced' || source.status === 'connected';
        const isActive = source.status === 'connecting' || source.status === 'syncing';

        return (
          <motion.div
            key={source.type}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col gap-2"
          >
            {/* Source header */}
            <div className="flex items-center gap-2">
              {isDone ? (
                <CheckCircle2 className="size-5 text-cl-success shrink-0" />
              ) : isActive ? (
                <Loader2 className="size-5 text-cl-accent animate-spin shrink-0" />
              ) : (
                <Circle className="size-5 text-cl-text-muted shrink-0" />
              )}
              <span className={cn(
                'text-sm font-semibold',
                isDone ? 'text-cl-success' : isActive ? 'text-cl-accent' : 'text-cl-text-muted'
              )}>
                {source.label}
              </span>
            </div>

            {/* Steps */}
            <AnimatePresence>
              {(isActive || isDone) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="ml-2.5 pl-4 border-l-2 border-cl-border-subtle flex flex-col gap-1.5"
                >
                  {steps.map((step, i) => {
                    const state = getStepState(source.status, i, steps.length);
                    return (
                      <motion.div
                        key={step}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.15 }}
                        className="flex items-center gap-2"
                      >
                        {state === 'completed' ? (
                          <CheckCircle2 className="size-3.5 text-cl-success shrink-0" />
                        ) : state === 'in_progress' ? (
                          <Loader2 className="size-3.5 text-cl-accent animate-spin shrink-0" />
                        ) : (
                          <Circle className="size-3.5 text-cl-text-muted shrink-0" />
                        )}
                        <span className={cn(
                          'text-xs',
                          state === 'completed' ? 'text-cl-text-secondary' :
                          state === 'in_progress' ? 'text-cl-accent' :
                          'text-cl-text-muted'
                        )}>
                          {step}
                        </span>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}

export { ConnectionSequence };
