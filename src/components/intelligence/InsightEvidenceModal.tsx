import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  TrendingDown,
  TrendingUp,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import type { EvidenceBasedInsight } from '@/domain/models/EnvironmentalIntelligence';
import { Badge } from '@/components/ui/Badge';

interface InsightEvidenceModalProps {
  insight: EvidenceBasedInsight | null;
  onClose: () => void;
}

export function InsightEvidenceModal({ insight, onClose }: InsightEvidenceModalProps) {
  const [showTechnical, setShowTechnical] = useState(false);

  if (!insight) return null;

  const { evidence, title, description, category, ruleId } = insight;

  const formattedDate = new Date(evidence.timestamp).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 6 }}
          transition={{ duration: 0.2 }}
          className="bg-cl-surface border border-cl-border rounded-[2px] w-full max-w-xl max-h-[88vh] overflow-y-auto shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          {/* HEADER */}
          <div className="p-6 pb-5 border-b border-cl-border flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <Badge variant="accent" className="w-fit text-[10px]">
                <Sparkles className="size-3.5" />
                Evidence & Traceability
              </Badge>
              <h2 className="text-xl font-bold text-cl-text tracking-tight mt-0.5">
                {title}
              </h2>
              <p className="text-xs text-cl-text-secondary leading-relaxed">
                {description}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-cl-bg-alt rounded-[2px] text-cl-text-secondary hover:text-cl-text transition-colors shrink-0 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* BODY: CLEAN VERTICAL STREAM */}
          <div className="p-6 flex flex-col gap-6">
            
            {/* PRIMARY VALUE */}
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">
                Key Measurement
              </span>
              <div className="flex items-baseline gap-3 mt-0.5">
                <span className="text-3xl font-extrabold text-cl-text font-mono">
                  {evidence.currentValue}
                </span>
                {evidence.changePercentage !== undefined && (
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-[2px] ${
                    evidence.changePercentage < 0
                      ? 'text-cl-success bg-cl-success-soft'
                      : 'text-amber-800 bg-amber-50'
                  }`}>
                    {evidence.changePercentage < 0 ? <TrendingDown className="size-3" /> : <TrendingUp className="size-3" />}
                    {evidence.changePercentage < 0 ? `${Math.abs(evidence.changePercentage)}% reduction` : `+${evidence.changePercentage}% increase`}
                  </span>
                )}
              </div>
            </div>

            {/* DATA DETAILS */}
            <div className="pt-5 border-t border-cl-border flex flex-col gap-3">
              <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">
                Data Details
              </span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3.5 gap-x-6">
                <div>
                  <span className="text-[11px] text-cl-text-muted block mb-0.5">Source Provider</span>
                  <span className="text-xs font-semibold text-cl-text">{evidence.sourceAuthority}</span>
                </div>
                <div>
                  <span className="text-[11px] text-cl-text-muted block mb-0.5">Last Updated</span>
                  <span className="text-xs font-semibold text-cl-text">{formattedDate}</span>
                </div>
                {evidence.previousValue && (
                  <div>
                    <span className="text-[11px] text-cl-text-muted block mb-0.5">Comparison Reference</span>
                    <span className="text-xs font-medium text-cl-text-secondary">{evidence.previousValue}</span>
                  </div>
                )}
                <div>
                  <span className="text-[11px] text-cl-text-muted block mb-0.5">Category</span>
                  <span className="text-xs font-medium text-cl-text-secondary">{category}</span>
                </div>
              </div>
            </div>

            {/* HOW THIS WAS DETERMINED */}
            <div className="pt-5 border-t border-cl-border flex flex-col gap-2.5">
              <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">
                How This Was Determined
              </span>
              
              {evidence.rawRecordSummary && (
                <p className="text-xs text-cl-text leading-relaxed">
                  {evidence.rawRecordSummary}
                </p>
              )}

              {evidence.formulaNote && (
                <div className="mt-1 p-3 rounded-[2px] bg-cl-bg-alt border border-cl-border font-mono text-xs text-cl-text-secondary">
                  <span className="text-[10px] text-cl-text-muted uppercase tracking-wider block mb-0.5 font-sans font-bold">Formula</span>
                  {evidence.formulaNote}
                </div>
              )}
            </div>

            {/* WHY YOU ARE SEEING THIS */}
            <div className="pt-5 border-t border-cl-border flex flex-col gap-1.5">
              <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">
                Why You Are Seeing This
              </span>
              <p className="text-xs text-cl-text-secondary leading-relaxed">
                CarbonLens continuously audits physical changes in your connected data. This insight was flagged to help you understand your primary drivers and track long-term progress.
              </p>
            </div>

            {/* OPTIONAL TECHNICAL DETAILS (COLLAPSIBLE) */}
            <div className="pt-3 border-t border-cl-border/60">
              <button
                type="button"
                onClick={() => setShowTechnical(!showTechnical)}
                className="text-xs text-cl-text-muted hover:text-cl-text flex items-center gap-1 font-medium transition-colors cursor-pointer"
              >
                <span>Technical Details</span>
                {showTechnical ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
              </button>

              {showTechnical && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-2.5 p-3 rounded-[2px] bg-cl-bg-alt border border-cl-border text-xs font-mono text-cl-text-muted flex flex-col gap-1"
                >
                  <div>Rule Identifier: <span className="text-cl-text font-semibold">{ruleId}</span></div>
                  <div>Metric Key: <span className="text-cl-text">{evidence.metricName}</span></div>
                  <div>Verification: <span className="text-cl-success font-medium">Deterministic Calculation</span></div>
                </motion.div>
              )}
            </div>

          </div>

          {/* FOOTER */}
          <div className="p-4 bg-cl-bg-alt border-t border-cl-border flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-[2px] bg-cl-text text-cl-surface text-xs font-semibold hover:bg-black transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
