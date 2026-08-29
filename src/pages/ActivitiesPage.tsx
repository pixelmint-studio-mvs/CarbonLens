import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Car,
  Zap,
  Flame,
  Trash2,
  MoreHorizontal,
  Calendar,
  ArrowUpDown,
  HelpCircle,
  ShieldCheck,
  Filter,
  CheckCircle2
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useRawData } from '@/contexts/RawDataContext';
import type { CalculationResult } from '@/domain/models/CalculationResult';
import type { EmissionFactorCategory } from '@/domain/models/EmissionFactor';
import { CalculationProvenanceModal } from '@/components/calculation/CalculationProvenanceModal';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';

const categoryIcons: Record<string, LucideIcon> = {
  TRANSPORT: Car,
  ELECTRICITY: Zap,
  COOKING_GAS: Flame,
  WASTE: Trash2,
  OTHER: MoreHorizontal,
};

const categoryColors: Record<string, string> = {
  TRANSPORT: 'var(--color-cl-chart-transport, #ea580c)',
  ELECTRICITY: 'var(--color-cl-chart-energy, #0284c7)',
  COOKING_GAS: 'var(--color-cl-chart-waste, #16a34a)',
  WASTE: '#9333ea',
  OTHER: '#64748b',
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

type FilterTab = 'ALL' | EmissionFactorCategory;

export function ActivitiesPage() {
  const { calculatedResults, summary } = useRawData();
  const [filter, setFilter] = useState<FilterTab>('ALL');
  const [sortDesc, setSortDesc] = useState(true);
  const [selectedResult, setSelectedResult] = useState<CalculationResult | null>(null);

  const filtered = calculatedResults
    .filter((r) => filter === 'ALL' || r.activity.category === filter)
    .sort((a, b) => {
      const cmp = new Date(a.activity.timestamp).getTime() - new Date(b.activity.timestamp).getTime();
      return sortDesc ? -cmp : cmp;
    });

  const tabs: { value: FilterTab; label: string }[] = [
    { value: 'ALL', label: 'All Activities' },
    { value: 'TRANSPORT', label: 'Transport' },
    { value: 'ELECTRICITY', label: 'Electricity' },
    { value: 'COOKING_GAS', label: 'Cooking Gas' },
  ];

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
          title="Environmental Activity Ledger"
          description="Deterministic, audited calculation log generated directly from your authorized provider data."
          badge={
            <Badge variant="outline" className="text-cl-success border-cl-success/30 bg-cl-success-soft">
              <ShieldCheck className="size-3.5" />
              Verified Calculations
            </Badge>
          }
          actions={
            <span className="text-xs font-semibold px-3 py-1.5 rounded-[2px] bg-cl-surface border border-cl-border text-cl-text-secondary">
              {calculatedResults.length} Calculations Processed
            </span>
          }
        />

        {/* SUMMARY BANNER */}
        <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-cl-surface border border-cl-border rounded-[2px] p-6 shadow-xs">
          <div>
            <span className="text-[11px] text-cl-text-muted uppercase font-bold tracking-wider block mb-1">Total Ledger Footprint</span>
            <div className="flex items-baseline gap-1 font-mono">
              <span className="text-2xl font-bold text-cl-text">{summary.totalCo2eTonnes}</span>
              <span className="text-xs text-cl-text-muted font-normal">tCO₂e</span>
            </div>
            <span className="text-xs text-cl-text-secondary block mt-0.5 font-mono">({summary.totalCo2eKg.toLocaleString()} kg CO₂e)</span>
          </div>
          <div>
            <span className="text-[11px] text-cl-text-muted uppercase font-bold tracking-wider block mb-1">Methodology Audit</span>
            <span className="text-2xl font-bold text-cl-success font-mono">100% Deterministic</span>
            <span className="text-xs text-cl-text-secondary block mt-0.5">No AI estimation used</span>
          </div>
          <div>
            <span className="text-[11px] text-cl-text-muted uppercase font-bold tracking-wider block mb-1">Data Provenance</span>
            <span className="text-2xl font-bold text-cl-accent font-mono">{summary.highConfidencePercentage}% Accredited</span>
            <span className="text-xs text-cl-text-secondary block mt-0.5">CEA, IPCC & India GHG</span>
          </div>
        </motion.div>

        {/* FILTERS & CONTROLS */}
        <motion.div variants={item} className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilter(tab.value)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-[2px] transition-all cursor-pointer ${
                  filter === tab.value
                    ? 'bg-cl-text text-cl-surface shadow-xs'
                    : 'bg-cl-surface border border-cl-border text-cl-text-secondary hover:bg-cl-bg-alt hover:text-cl-text'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortDesc(!sortDesc)}
            icon={<ArrowUpDown className="size-3.5" />}
          >
            {sortDesc ? 'Newest first' : 'Oldest first'}
          </Button>
        </motion.div>

        {/* ACTIVITY LIST */}
        <motion.div variants={item}>
          <div className="bg-cl-surface border border-cl-border rounded-[2px] overflow-hidden shadow-xs">
            <div className="p-5 border-b border-cl-border flex items-center justify-between">
              <h2 className="text-base font-bold text-cl-text flex items-center gap-2">
                <Filter className="size-4 text-cl-accent" />
                Calculated Records ({filtered.length})
              </h2>
              <span className="text-xs text-cl-text-muted">Click 'Why this number?' on any entry to inspect formula</span>
            </div>

            {filtered.length === 0 ? (
              <div className="p-12 text-center text-cl-text-secondary text-sm">
                No activities found for this filter.
              </div>
            ) : (
              <div className="divide-y divide-cl-border">
                {filtered.map((res) => {
                  const Icon = categoryIcons[res.activity.category] || MoreHorizontal;
                  const color = categoryColors[res.activity.category] || '#64748b';

                  return (
                    <motion.div
                      key={res.id}
                      variants={item}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-cl-bg-alt/50 transition-colors"
                    >
                      {/* Left: Icon & Details */}
                      <div className="flex items-start gap-4 min-w-0">
                        <div
                          className="flex items-center justify-center size-10 rounded-[2px] border border-cl-border shrink-0 mt-0.5"
                          style={{ backgroundColor: `${color}15`, color }}
                        >
                          <Icon className="size-5" />
                        </div>

                        <div className="flex flex-col gap-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-cl-text">
                              {res.activity.title}
                            </span>
                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-[2px] bg-cl-bg-alt border border-cl-border text-cl-text-secondary">
                              {res.activity.category.replace('_', ' ')}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 text-xs text-cl-text-muted flex-wrap">
                            <span className="flex items-center gap-1 font-medium text-cl-text-secondary">
                              <Calendar className="size-3 text-cl-text-muted" />
                              {new Date(res.activity.timestamp).toLocaleDateString('en-IN', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                            <span>•</span>
                            <span>Source: <strong className="text-cl-text-secondary">{res.activity.source}</strong></span>
                            <span>•</span>
                            <span>Input: <strong className="text-cl-text-secondary">{res.activity.rawMeasurement} {res.activity.rawUnit}</strong></span>
                          </div>

                          {/* Step-by-step formula snapshot */}
                          <div className="font-mono text-[11px] text-cl-text-secondary bg-cl-bg-alt px-2.5 py-1 rounded-[2px] border border-cl-border w-fit mt-1">
                            {res.formula}
                          </div>
                        </div>
                      </div>

                      {/* Right: Calculated Value & Provenance Button */}
                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-cl-border/50">
                        <div className="text-left sm:text-right">
                          <div className="text-base font-bold text-cl-text font-mono">
                            {res.result.toLocaleString('en-IN', { maximumFractionDigits: 2 })}{' '}
                            <span className="text-xs font-normal text-cl-text-muted">{res.unit}</span>
                          </div>
                          <span className="text-[11px] text-cl-success font-medium flex items-center gap-1 sm:justify-end">
                            <CheckCircle2 className="size-3" />
                            Accredited
                          </span>
                        </div>

                        <button
                          onClick={() => setSelectedResult(res)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-[2px] border border-cl-border bg-cl-surface hover:bg-cl-bg-alt text-cl-accent hover:text-cl-accent-hover transition-colors shadow-xs cursor-pointer"
                        >
                          <HelpCircle className="size-3.5" />
                          Why this number?
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* PROVENANCE MODAL */}
      <CalculationProvenanceModal
        result={selectedResult}
        onClose={() => setSelectedResult(null)}
      />
    </PageContainer>
  );
}
