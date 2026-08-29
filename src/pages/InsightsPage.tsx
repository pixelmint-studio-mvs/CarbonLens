import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingDown,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Info,
  ArrowRight
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { useRawData } from '@/contexts/RawDataContext';
import type { EvidenceBasedInsight } from '@/domain/models/EnvironmentalIntelligence';
import { InsightEvidenceModal } from '@/components/intelligence/InsightEvidenceModal';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

const typeConfig = {
  POSITIVE: {
    icon: TrendingDown,
    badgeVariant: 'outline' as const,
    badgeClass: 'text-cl-success border-cl-success/30 bg-cl-success-soft',
    label: 'Positive Progress',
    borderClass: 'border-l-2 border-l-cl-success',
  },
  ATTENTION: {
    icon: AlertTriangle,
    badgeVariant: 'outline' as const,
    badgeClass: 'text-amber-800 border-amber-300 bg-amber-50',
    label: 'Attention Required',
    borderClass: 'border-l-2 border-l-amber-500',
  },
  INFORMATIONAL: {
    icon: Info,
    badgeVariant: 'outline' as const,
    badgeClass: 'text-cl-accent border-cl-accent/30 bg-cl-accent-soft',
    label: 'Observation',
    borderClass: 'border-l-2 border-l-cl-accent',
  },
  MILESTONE: {
    icon: Sparkles,
    badgeVariant: 'outline' as const,
    badgeClass: 'text-purple-700 border-purple-300 bg-purple-50',
    label: 'Milestone',
    borderClass: 'border-l-2 border-l-purple-500',
  },
};

export function InsightsPage() {
  const { intelligence } = useRawData();
  const [selectedInsight, setSelectedInsight] = useState<EvidenceBasedInsight | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  const { insights, baseline } = intelligence;

  const filteredInsights = insights.filter(
    (ins) => filterCategory === 'ALL' || ins.category === filterCategory
  );

  const positiveCount = insights.filter(i => i.type === 'POSITIVE').length;
  const attentionCount = insights.filter(i => i.type === 'ATTENTION').length;

  return (
    <PageContainer>
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-6 md:gap-8"
      >
        {/* HEADER */}
        <PageHeader
          title="Environmental Intelligence & Insights"
          description="Deterministic observations derived from your physical activity data without moral judgment or peer shaming."
          badge={
            <Badge variant="outline" className="text-cl-success border-cl-success/30 bg-cl-success-soft">
              <ShieldCheck className="size-3.5" />
              Evidence-Backed
            </Badge>
          }
        />

        {/* INTELLIGENCE METRIC HIGHLIGHTS */}
        <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-cl-surface border border-cl-border rounded-[2px] p-6 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="size-10 rounded-[2px] bg-cl-success-soft flex items-center justify-center text-cl-success shrink-0">
              <CheckCircle2 className="size-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider block">Positive Observations</span>
              <span className="text-2xl font-bold text-cl-text font-mono">{positiveCount}</span>
              <span className="text-xs text-cl-text-secondary block">Verified efficiency gains</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="size-10 rounded-[2px] bg-amber-50 flex items-center justify-center text-amber-700 shrink-0">
              <AlertTriangle className="size-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider block">Attention Areas</span>
              <span className="text-2xl font-bold text-cl-text font-mono">{attentionCount}</span>
              <span className="text-xs text-cl-text-secondary block">Compliance & usage spikes</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="size-10 rounded-[2px] bg-cl-accent-soft flex items-center justify-center text-cl-accent shrink-0">
              <Sparkles className="size-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider block">Baseline Reference</span>
              <div className="flex items-baseline gap-1 font-mono">
                <span className="text-2xl font-bold text-cl-text">{baseline.monthlyAverageTonnes}</span>
                <span className="text-xs text-cl-text-muted font-normal">tCO₂e/mo</span>
              </div>
              <span className="text-xs text-cl-text-secondary block">{baseline.periodDays}-day reference average</span>
            </div>
          </div>
        </motion.div>

        {/* FILTER BUTTONS */}
        <motion.div variants={item} className="flex flex-wrap items-center gap-2">
          {['ALL', 'TRANSPORT', 'ELECTRICITY'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-[2px] transition-all cursor-pointer ${
                filterCategory === cat
                  ? 'bg-cl-text text-cl-surface shadow-xs'
                  : 'bg-cl-surface border border-cl-border text-cl-text-secondary hover:bg-cl-bg-alt hover:text-cl-text'
              }`}
            >
              {cat === 'ALL' ? 'All Insights' : cat === 'TRANSPORT' ? 'Transportation' : 'Electricity'}
            </button>
          ))}
        </motion.div>

        {/* INSIGHTS GRID */}
        <motion.div variants={item} className="flex flex-col gap-3">
          {filteredInsights.length === 0 ? (
            <div className="p-12 text-center text-cl-text-secondary bg-cl-surface rounded-[2px] border border-cl-border text-sm">
              No insights found for this filter.
            </div>
          ) : (
            filteredInsights.map((ins) => {
              const config = typeConfig[ins.type] || typeConfig.INFORMATIONAL;
              const Icon = config.icon;

              return (
                <motion.div
                  key={ins.id}
                  variants={item}
                  className={`p-5 rounded-[2px] bg-cl-surface border border-cl-border ${config.borderClass} shadow-xs hover:bg-cl-bg-alt/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4`}
                >
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    <div className="size-9 rounded-[2px] border border-cl-border bg-cl-bg-alt flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="size-4 text-cl-text" />
                    </div>

                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-[2px] ${config.badgeClass}`}>
                          {config.label}
                        </span>
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-[2px] bg-cl-bg border border-cl-border text-cl-text-muted">
                          {ins.category}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-cl-text">
                        {ins.title}
                      </h3>
                      <p className="text-xs text-cl-text-secondary leading-relaxed max-w-2xl">
                        {ins.description}
                      </p>

                      <div className="flex items-center gap-3 text-xs text-cl-text-muted mt-0.5 flex-wrap">
                        <span>Source: <strong className="text-cl-text-secondary">{ins.evidence.sourceAuthority.split('/')[0]}</strong></span>
                        <span>•</span>
                        <span>Metric: <strong className="text-cl-text-secondary font-mono">{ins.evidence.currentValue}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-cl-border/50">
                    <button
                      onClick={() => setSelectedInsight(ins)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-cl-border bg-cl-surface hover:bg-cl-bg-alt text-cl-accent text-xs font-semibold transition-colors shadow-xs cursor-pointer"
                    >
                      View Evidence & Math <ArrowRight className="size-3" />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </motion.div>
      </motion.div>

      {/* EVIDENCE MODAL */}
      <InsightEvidenceModal
        insight={selectedInsight}
        onClose={() => setSelectedInsight(null)}
      />
    </PageContainer>
  );
}
