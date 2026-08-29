// ─── How It Works — Architecture Explainer ───────────────────

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

const steps = [
  { label: 'Consent', description: 'User authorizes data access through consent layer', color: 'text-cl-info' },
  { label: 'Data Sources', description: 'Parivahan, Electricity Board, Gas Provider', color: 'text-cl-accent' },
  { label: 'Mock API Gateway', description: 'Simulated API — swappable with real providers', color: 'text-cl-warning' },
  { label: 'Normalization', description: 'Raw data → Unified Activity Model', color: 'text-cl-info' },
  { label: 'Emission Engine', description: 'Activity × Emission Factor = CO₂e', color: 'text-cl-accent' },
  { label: 'Carbon Intelligence', description: 'Score, breakdown, trends, insights', color: 'text-cl-success' },
  { label: 'Action Engine', description: 'Personalized recommendations', color: 'text-cl-accent' },
  { label: 'Policy Simulation', description: 'Impact classification, penalties, incentives', color: 'text-cl-warning' },
];

interface HowItWorksProps {
  className?: string;
}

function HowItWorks({ className }: HowItWorksProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={cn('bg-cl-surface border border-cl-border rounded-[2px] shadow-xs', className)}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-cl-text">How CarbonLens Works</span>
          <Badge variant="outline" className="text-[10px]">Architecture</Badge>
        </div>
        {expanded ? (
          <ChevronUp className="size-4 text-cl-text-muted" />
        ) : (
          <ChevronDown className="size-4 text-cl-text-muted" />
        )}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 flex flex-col gap-0 border-t border-cl-border pt-3">
              {steps.map((step, i) => (
                <div key={step.label} className="flex items-start gap-3 relative py-2">
                  {i < steps.length - 1 && (
                    <div className="absolute left-[5px] top-[24px] w-0.5 h-[calc(100%-12px)] bg-cl-border" />
                  )}
                  <div className={cn('size-3 rounded-[1px] border-2 mt-0.5 shrink-0',
                    step.color.replace('text-', 'border-'),
                    'bg-cl-bg'
                  )} />
                  <div className="flex flex-col gap-0.5">
                    <span className={cn('text-xs font-bold', step.color)}>{step.label}</span>
                    <span className="text-xs text-cl-text-muted">{step.description}</span>
                  </div>
                </div>
              ))}

              <div className="mt-3 p-3 bg-cl-bg-alt rounded-[2px] border border-cl-border">
                <p className="text-xs text-cl-text-secondary leading-relaxed">
                  <strong className="text-cl-text">When real APIs become available:</strong>{' '}
                  Replace the provider implementation — keep the entire intelligence layer unchanged.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { HowItWorks };
