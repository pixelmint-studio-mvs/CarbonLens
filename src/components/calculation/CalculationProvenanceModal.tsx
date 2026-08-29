import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldCheck,
  Calculator,
  Database,
  FileCheck,
  Globe,
  Calendar,
  Layers,
  CheckCircle2
} from 'lucide-react';
import type { CalculationResult } from '@/domain/models/CalculationResult';
import { Badge } from '@/components/ui/Badge';

interface CalculationProvenanceModalProps {
  result: CalculationResult | null;
  onClose: () => void;
}

export function CalculationProvenanceModal({ result, onClose }: CalculationProvenanceModalProps) {
  if (!result) return null;

  const { activity, emissionFactor: ef, formula } = result;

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
          className="bg-cl-surface border border-cl-border rounded-[2px] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          {/* HEADER */}
          <div className="p-6 border-b border-cl-border flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="accent">
                  <Calculator className="size-3.5" />
                  Calculation Provenance
                </Badge>
                <Badge variant="outline" className="text-cl-success border-cl-success/30 bg-cl-success-soft">
                  <ShieldCheck className="size-3.5" />
                  Deterministic & Verified
                </Badge>
              </div>
              <h2 className="text-xl font-bold text-cl-text tracking-tight mt-0.5">
                Why this number?
              </h2>
              <p className="text-xs text-cl-text-secondary">
                Inspect the exact mathematical formula, emission factor authority, and source data used to calculate this impact.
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

          <div className="p-6 flex flex-col gap-6">
            
            {/* HERO IMPACT CARD */}
            <div className="bg-cl-bg-alt border border-cl-border rounded-[2px] p-5 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider block mb-0.5">
                    Calculated Carbon Impact
                  </span>
                  <div className="text-3xl font-extrabold text-cl-text font-mono">
                    {result.result.toLocaleString('en-IN', { maximumFractionDigits: 2 })}{' '}
                    <span className="text-sm font-normal text-cl-text-muted">{result.unit}</span>
                  </div>
                </div>
                <div className="sm:text-right">
                  <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider block mb-0.5">
                    Activity
                  </span>
                  <span className="text-sm font-bold text-cl-text">
                    {activity.title}
                  </span>
                </div>
              </div>

              {/* FORMULA STEP-BY-STEP */}
              <div className="pt-3 border-t border-cl-border flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider flex items-center gap-1.5">
                  <Calculator className="size-3.5 text-cl-accent" />
                  Calculation Formula
                </span>
                <div className="p-3 bg-cl-surface rounded-[2px] border border-cl-border font-mono text-xs font-semibold text-cl-text overflow-x-auto">
                  {formula}
                </div>
              </div>
            </div>

            {/* TWO-COLUMN AUDIT DETAILS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* SOURCE ACTIVITY TRACEABILITY */}
              <div className="bg-cl-surface rounded-[2px] border border-cl-border p-4 flex flex-col gap-3">
                <h3 className="text-xs font-bold text-cl-text uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-cl-border">
                  <Database className="size-3.5 text-cl-accent" />
                  Input Activity
                </h3>
                
                <div className="flex flex-col gap-2.5 text-xs">
                  <div>
                    <span className="text-cl-text-muted block">Provider / Data Source</span>
                    <span className="font-semibold text-cl-text">{activity.source}</span>
                  </div>
                  <div>
                    <span className="text-cl-text-muted block">Recorded Measurement</span>
                    <span className="font-semibold text-cl-text font-mono">
                      {activity.rawMeasurement} {activity.rawUnit}
                    </span>
                  </div>
                  <div>
                    <span className="text-cl-text-muted block">Timestamp</span>
                    <span className="font-semibold text-cl-text">
                      {new Date(activity.timestamp).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div>
                    <span className="text-cl-text-muted block">Data Confidence & Verification</span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-[2px] bg-cl-success-soft text-cl-success">
                        {activity.dataConfidence} CONFIDENCE
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-[2px] bg-cl-accent-soft text-cl-accent">
                        {activity.verificationStatus}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* EMISSION FACTOR AUDIT */}
              <div className="bg-cl-surface rounded-[2px] border border-cl-border p-4 flex flex-col gap-3">
                <h3 className="text-xs font-bold text-cl-text uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-cl-border">
                  <FileCheck className="size-3.5 text-cl-accent" />
                  Emission Factor Citation
                </h3>

                <div className="flex flex-col gap-2.5 text-xs">
                  <div>
                    <span className="text-cl-text-muted block">Issuing Authority / Source</span>
                    <span className="font-semibold text-cl-text">{ef.source}</span>
                  </div>
                  <div>
                    <span className="text-cl-text-muted block">Factor Value & Version</span>
                    <span className="font-semibold text-cl-text font-mono">
                      {ef.value} {ef.co2eUnit}/{ef.unit} (v{ef.version})
                    </span>
                  </div>
                  <div>
                    <span className="text-cl-text-muted block">Geographic Scope</span>
                    <span className="font-semibold text-cl-text flex items-center gap-1.5 mt-0.5">
                      <Globe className="size-3 text-cl-text-muted" />
                      {ef.geography}
                    </span>
                  </div>
                  <div>
                    <span className="text-cl-text-muted block">Effective Period</span>
                    <span className="font-semibold text-cl-text flex items-center gap-1.5 mt-0.5">
                      <Calendar className="size-3 text-cl-text-muted" />
                      Since {new Date(ef.effectiveDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* METHODOLOGY NOTE */}
            <div className="bg-cl-bg-alt rounded-[2px] border border-cl-border p-4 flex flex-col gap-1.5">
              <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="size-3.5 text-cl-accent" />
                Scientific Methodology
              </span>
              <p className="text-xs text-cl-text-secondary leading-relaxed">
                {ef.methodology}
              </p>
            </div>

            {/* REPRODUCIBILITY GUARANTEE FOOTER */}
            <div className="p-3.5 rounded-[2px] bg-cl-success-soft border border-cl-success/20 flex items-center gap-3">
              <CheckCircle2 className="size-4.5 text-cl-success shrink-0" />
              <p className="text-xs text-cl-text-secondary leading-relaxed">
                <strong>100% Deterministic Guarantee:</strong> CarbonLens does not use AI models or estimates to generate carbon values. Anyone running this calculation with the same inputs and factor version will achieve the identical result.
              </p>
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
