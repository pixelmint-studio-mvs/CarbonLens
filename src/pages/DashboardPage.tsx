import { useState } from 'react';
import {
  TrendingDown,
  TrendingUp,
  ArrowRight,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Info,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Clock
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

import { useRawData } from '@/contexts/RawDataContext';
import { useAuth } from '@/contexts/AuthContext';
import { getGreeting } from '@/lib/utils';
import { CalculationProvenanceModal } from '@/components/calculation/CalculationProvenanceModal';
import { InsightEvidenceModal } from '@/components/intelligence/InsightEvidenceModal';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import type { CalculationResult } from '@/domain/models/CalculationResult';
import type { EvidenceBasedInsight } from '@/domain/models/EnvironmentalIntelligence';

type ComparisonMode = 'vsBaseline' | 'vsPreviousMonth' | 'vsPreviousQuarter';

export function DashboardPage() {
  const { user } = useAuth();
  const { summary, calculatedResults, intelligence } = useRawData();
  const [selectedResult, setSelectedResult] = useState<CalculationResult | null>(null);
  const [selectedInsight, setSelectedInsight] = useState<EvidenceBasedInsight | null>(null);
  const [comparisonMode, setComparisonMode] = useState<ComparisonMode>('vsBaseline');
  const [simTransit, setSimTransit] = useState(0);

  const userName = user?.profile?.firstName || 'Citizen';
  const { pillars, baseline, insights } = intelligence;

  // Active Comparison Metric
  const activeComparison = pillars.improvement.comparisons[comparisonMode];
  const isComparisonImproving = activeComparison.trendDirection === 'IMPROVED';
  const comparisonDeltaAbs = Math.abs(activeComparison.percentChange);

  // Dynamic values
  const currentImpactTonnes = pillars.absoluteImpact.currentMonthTonnes || summary.totalCo2eTonnes || 0;

  // What-if simulation
  const projectedImpactTonnes = Math.max(0, Math.round((currentImpactTonnes - (simTransit * 0.0092)) * 100) / 100);
  const reductionPercent = currentImpactTonnes > 0 
    ? Math.round(((currentImpactTonnes - projectedImpactTonnes) / currentImpactTonnes) * 100) 
    : 0;

  // Chart data
  const breakdownData = summary.categoryBreakdown.length > 0
    ? summary.categoryBreakdown.map(c => ({
        name: c.name,
        value: c.co2eTonnes,
        color: c.color,
        percentage: c.percentage,
        kg: c.co2eKg,
      }))
    : [
        { name: 'Transportation', value: 0, color: 'var(--color-cl-chart-transport, #ea580c)', percentage: 0, kg: 0 },
        { name: 'Electricity', value: 0, color: 'var(--color-cl-chart-energy, #0284c7)', percentage: 0, kg: 0 },
      ];

  const trendData = summary.monthlyTrend.length > 0
    ? summary.monthlyTrend.map(m => ({
        month: m.month,
        value: m.co2eTonnes,
        kg: m.co2eKg,
      }))
    : [{ month: 'Current', value: currentImpactTonnes, kg: summary.totalCo2eKg }];

  const topResult = calculatedResults[0] || null;

  return (
    <PageContainer>
      
      {/* HEADER */}
      <PageHeader
        title={`${getGreeting()}, ${userName}`}
        description="Personal Environmental Intelligence — calculated from verified data sources without peer shaming."
        badge={
          <Badge variant="outline" className="text-cl-success border-cl-success/30 bg-cl-success-soft">
            <ShieldCheck className="size-3.5" />
            Verified Intelligence
          </Badge>
        }
      />

      {/* PRIMARY ENVIRONMENTAL SUMMARY WITH BASELINE COMPARISON */}
      <section className="flex flex-col gap-6 p-6 md:p-8 rounded-[2px] bg-cl-surface border border-cl-border shadow-xs">
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6">
          
          {/* Main Number */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-cl-text-secondary uppercase tracking-wider">
                Your Calculated Environmental Impact
              </span>
              <button
                onClick={() => topResult && setSelectedResult(topResult)}
                className="text-xs text-cl-accent hover:underline flex items-center gap-1 font-medium cursor-pointer"
              >
                <HelpCircle className="size-3.5" />
                Why this number?
              </button>
            </div>
            
            <div className="flex items-baseline gap-2 text-5xl md:text-6xl font-bold text-cl-text tracking-tight font-mono">
              <span>{currentImpactTonnes.toFixed(2)}</span>
              <span className="text-xl md:text-2xl text-cl-text-muted font-normal ml-0.5">tCO₂e</span>
            </div>

            {/* Comparison Pill with Timeframe Toggle */}
            <div className="flex flex-wrap items-center gap-3 mt-1">
              <span className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-[2px] border ${
                isComparisonImproving ? 'text-cl-success bg-cl-success-soft border-cl-success/20' : 'text-amber-800 bg-amber-50 border-amber-200'
              }`}>
                {isComparisonImproving ? <TrendingDown className="size-3.5" /> : <TrendingUp className="size-3.5" />}
                {comparisonDeltaAbs > 0 ? `${comparisonDeltaAbs}%` : '0%'}
              </span>
              <span className="text-xs font-medium text-cl-text-secondary">
                {activeComparison.comparisonLabel} ({activeComparison.deltaValue > 0 ? `+${activeComparison.deltaValue}` : activeComparison.deltaValue} kg CO₂e)
              </span>
            </div>
          </div>

          {/* Timeframe Comparison Selector */}
          <div className="flex flex-col gap-2 w-full lg:w-auto self-stretch lg:self-auto">
            <span className="text-xs font-semibold text-cl-text-muted uppercase tracking-wider">
              Compare Performance Against:
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-[2px] bg-cl-bg-alt border border-cl-border">
              <button
                onClick={() => setComparisonMode('vsBaseline')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[2px] transition-all cursor-pointer ${
                  comparisonMode === 'vsBaseline'
                    ? 'bg-cl-surface text-cl-text shadow-xs border border-cl-border'
                    : 'text-cl-text-secondary hover:text-cl-text'
                }`}
              >
                Personal Baseline
              </button>
              <button
                onClick={() => setComparisonMode('vsPreviousMonth')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[2px] transition-all cursor-pointer ${
                  comparisonMode === 'vsPreviousMonth'
                    ? 'bg-cl-surface text-cl-text shadow-xs border border-cl-border'
                    : 'text-cl-text-secondary hover:text-cl-text'
                }`}
              >
                Previous Month
              </button>
              <button
                onClick={() => setComparisonMode('vsPreviousQuarter')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[2px] transition-all cursor-pointer ${
                  comparisonMode === 'vsPreviousQuarter'
                    ? 'bg-cl-surface text-cl-text shadow-xs border border-cl-border'
                    : 'text-cl-text-secondary hover:text-cl-text'
                }`}
              >
                Prev Quarter
              </button>
            </div>
          </div>

        </div>

        {/* Baseline Metadata Bar */}
        <div className="pt-4 border-t border-cl-border flex flex-wrap items-center justify-between gap-4 text-xs text-cl-text-secondary">
          <div className="flex items-center gap-2">
            <Clock className="size-3.5 text-cl-accent" />
            <span>
              <strong>Personal 90-Day Baseline:</strong> {baseline.monthlyAverageTonnes} tCO₂e/mo ({baseline.monthlyAverageKg} kg/mo)
            </span>
          </div>
          <div>
            <span>Largest Contributor: <strong className="text-cl-text">{pillars.absoluteImpact.largestContributor?.name || 'None'} ({pillars.absoluteImpact.largestContributor?.percentage || 0}%)</strong></span>
          </div>
        </div>
      </section>

      {/* 5 DISTINCT PERFORMANCE PILLARS */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base md:text-lg font-bold text-cl-text tracking-tight flex items-center gap-2">
            <Layers className="size-4 text-cl-accent" />
            5 Dimensions of Environmental Performance
          </h2>
          <span className="text-xs text-cl-text-muted">Unbundled & Transparent</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
          
          {/* Pillar 1: Absolute Impact */}
          <div className="p-5 rounded-[2px] bg-cl-surface border border-cl-border flex flex-col justify-between h-full shadow-xs">
            <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">1. Absolute Impact</span>
            <div className="my-3 flex items-baseline gap-1 font-mono">
              <span className="text-2xl font-bold text-cl-text">{summary.totalCo2eTonnes}</span>
              <span className="text-xs text-cl-text-muted font-normal">tCO₂e</span>
            </div>
            <span className="text-xs text-cl-text-secondary truncate pt-2 border-t border-cl-border/50">
              Top: {pillars.absoluteImpact.largestContributor?.name || 'None'}
            </span>
          </div>

          {/* Pillar 2: Efficiency */}
          <div className="p-5 rounded-[2px] bg-cl-surface border border-cl-border flex flex-col justify-between h-full shadow-xs">
            <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">2. Efficiency</span>
            <div className="my-3 flex items-baseline gap-1 font-mono">
              <span className="text-2xl font-bold text-cl-accent">{pillars.efficiency.monthlyElectricityKwh}</span>
              <span className="text-xs text-cl-text-muted font-normal">kWh/mo</span>
            </div>
            <span className="text-xs text-cl-text-secondary pt-2 border-t border-cl-border/50">
              {pillars.efficiency.cleanTransitSharePercent}% clean transit
            </span>
          </div>

          {/* Pillar 3: Improvement */}
          <div className="p-5 rounded-[2px] bg-cl-surface border border-cl-border flex flex-col justify-between h-full shadow-xs">
            <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">3. Improvement</span>
            <div className="my-3 flex items-baseline gap-1 font-mono">
              <span className={`text-2xl font-bold ${isComparisonImproving ? 'text-cl-success' : 'text-cl-text'}`}>
                {activeComparison.percentChange < 0 ? `${Math.abs(activeComparison.percentChange)}%` : `+${activeComparison.percentChange}%`}
              </span>
              <span className="text-xs text-cl-text-muted font-normal">{isComparisonImproving ? 'better' : 'change'}</span>
            </div>
            <span className="text-xs text-cl-text-secondary truncate pt-2 border-t border-cl-border/50">
              {pillars.improvement.statusLabel}
            </span>
          </div>

          {/* Pillar 4: Compliance */}
          <div className="p-5 rounded-[2px] bg-cl-surface border border-cl-border flex flex-col justify-between h-full shadow-xs">
            <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">4. Compliance</span>
            <div className="my-3 flex items-center gap-1.5">
              {pillars.compliance.pucStatus === 'EXPIRING_SOON' ? (
                <span className="text-xs font-bold text-amber-700 flex items-center gap-1">
                  <AlertTriangle className="size-3.5" /> Expiring Soon
                </span>
              ) : pillars.compliance.pucStatus === 'VALID' ? (
                <span className="text-xs font-bold text-cl-success flex items-center gap-1">
                  <CheckCircle2 className="size-3.5" /> 100% Valid
                </span>
              ) : (
                <span className="text-xs font-bold text-cl-text-secondary">Not Required</span>
              )}
            </div>
            <span className="text-[11px] text-cl-text-muted truncate pt-2 border-t border-cl-border/50">
              {pillars.compliance.pucDetails.slice(0, 24)}...
            </span>
          </div>

          {/* Pillar 5: Verified Actions */}
          <div className="p-5 rounded-[2px] bg-cl-surface border border-cl-border flex flex-col justify-between h-full shadow-xs">
            <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">5. Verified Actions</span>
            <div className="my-3 flex items-baseline gap-1 font-mono">
              <span className="text-2xl font-bold text-cl-success">{pillars.verifiedSustainableActions.totalAvoidedCo2eKg}</span>
              <span className="text-xs text-cl-text-muted font-normal">kg saved</span>
            </div>
            <span className="text-xs text-cl-text-secondary pt-2 border-t border-cl-border/50">
              {pillars.verifiedSustainableActions.totalActionsCount} verified actions
            </span>
          </div>

        </div>
      </section>

      {/* EVIDENCE-BASED INSIGHTS PREVIEW */}
      <section className="flex flex-col gap-4 p-6 md:p-8 rounded-[2px] bg-cl-surface border border-cl-border shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base md:text-lg font-bold text-cl-text flex items-center gap-2">
              <Sparkles className="size-4 text-cl-accent" />
              Evidence-Based Intelligence
            </h2>
            <p className="text-xs text-cl-text-secondary mt-0.5">
              Deterministic observations derived directly from your verified activity records.
            </p>
          </div>
          <a href="/app/insights" className="text-xs text-cl-accent font-medium hover:underline flex items-center gap-1">
            All Insights ({insights.length}) <ArrowRight className="size-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.slice(0, 2).map((ins) => (
            <div
              key={ins.id}
              className="p-5 rounded-[2px] bg-cl-bg-alt border border-cl-border flex flex-col justify-between gap-4 h-full"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-[2px] bg-cl-surface border border-cl-border text-cl-text-secondary">
                    {ins.category}
                  </span>
                  <span className="text-xs font-bold text-cl-accent font-mono">
                    {ins.evidence.currentValue}
                  </span>
                </div>
                <h3 className="font-bold text-sm text-cl-text">{ins.title}</h3>
                <p className="text-xs text-cl-text-secondary mt-1 leading-relaxed">{ins.description}</p>
              </div>

              <div className="pt-3 border-t border-cl-border/60 flex items-center justify-between">
                <span className="text-[11px] text-cl-text-muted">Source: {ins.evidence.sourceAuthority.split('/')[0]}</span>
                <button
                  onClick={() => setSelectedInsight(ins)}
                  className="text-xs font-semibold text-cl-accent hover:underline flex items-center gap-1 cursor-pointer"
                >
                  View Evidence <ArrowRight className="size-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CHARTS ROW — EQUAL HEIGHT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        
        {/* IMPACT BREAKDOWN */}
        <section className="flex flex-col justify-between p-6 md:p-8 rounded-[2px] bg-cl-surface border border-cl-border shadow-xs h-full">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base md:text-lg font-bold text-cl-text">Category Distribution</h2>
            <span className="text-xs text-cl-text-muted uppercase tracking-wider">Physical Breakdown</span>
          </div>
          
          <div className="h-[220px] w-full my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={breakdownData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {breakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => [`${value} tCO₂e`, 'Calculated Impact']}
                  contentStyle={{ borderRadius: '2px', border: '1px solid var(--color-cl-border)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-col gap-2 divide-y divide-cl-border/50 mt-4 pt-2 border-t border-cl-border">
            {breakdownData.map(item => (
              <div key={item.name} className="flex items-center justify-between text-xs pt-2">
                <div className="flex items-center gap-2.5">
                  <div className="size-2.5 rounded-[1px]" style={{ backgroundColor: item.color }} />
                  <span className="font-semibold text-cl-text-secondary">{item.name}</span>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-cl-text-muted">({item.percentage}%)</span>
                  <span className="font-bold text-cl-text">{item.value} tCO₂e</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* MONTHLY TREND */}
        <section className="flex flex-col justify-between p-6 md:p-8 rounded-[2px] bg-cl-surface border border-cl-border shadow-xs h-full">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base md:text-lg font-bold text-cl-text">Historical Progression</h2>
            <span className="text-xs text-cl-text-muted uppercase tracking-wider">Chronological Ledger</span>
          </div>

          <div className="h-[220px] w-full my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-cl-accent)" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="var(--color-cl-accent)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--color-cl-text-muted)', fontSize: 11, fontWeight: 500 }} 
                  dy={6} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--color-cl-text-muted)', fontSize: 11, fontWeight: 500 }} 
                />
                <Tooltip 
                  formatter={(value: any) => [`${value} tCO₂e`, 'Emissions']}
                  contentStyle={{ borderRadius: '2px', border: '1px solid var(--color-cl-border)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '8px 12px' }}
                  itemStyle={{ color: 'var(--color-cl-accent)', fontWeight: 600 }}
                />
                <Area type="monotone" dataKey="value" stroke="var(--color-cl-accent)" strokeWidth={2.5} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3.5 rounded-[2px] bg-cl-bg-alt border border-cl-border flex items-center justify-between text-xs text-cl-text-secondary mt-4">
            <span className="flex items-center gap-1.5">
              <Info className="size-3.5 text-cl-accent" />
              Dynamic calculations
            </span>
            <span className="font-semibold text-cl-text font-mono">
              Total {summary.totalCo2eTonnes} tCO₂e ({summary.monthlyTrend.length} periods)
            </span>
          </div>
        </section>
        
      </div>

      {/* WHAT-IF SIMULATOR */}
      <section className="flex flex-col gap-4 p-6 md:p-8 rounded-[2px] bg-cl-surface border border-cl-border shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base md:text-lg font-bold text-cl-text">What-If Transition Simulator</h2>
            <p className="text-xs text-cl-text-secondary mt-0.5">
              Simulate shifting private vehicle trips to public transit to model physical carbon reductions.
            </p>
          </div>
          <span className="text-xs text-cl-text-muted uppercase tracking-wider">Deterministic Modeling</span>
        </div>
        
        <div className="flex flex-col gap-2 mt-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-cl-text">Weekly private trips replaced with Metro/Bus</span>
            <span className="font-bold text-cl-accent font-mono">{simTransit} trips / week</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="10" 
            value={simTransit} 
            onChange={(e) => setSimTransit(parseInt(e.target.value))}
            className="w-full accent-cl-accent h-1.5 bg-cl-bg-alt rounded-[1px] appearance-none cursor-pointer"
          />
        </div>

        <div className="pt-4 border-t border-cl-border flex items-end justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">
              Projected Monthly Footprint
            </span>
            <div className="flex items-baseline gap-2 font-mono">
              <span className="text-sm text-cl-text-muted line-through font-medium">
                {currentImpactTonnes.toFixed(2)}
              </span>
              <ArrowRight className="size-3.5 text-cl-text-muted" />
              <span className="text-2xl font-bold text-cl-text">
                {projectedImpactTonnes.toFixed(2)}{' '}
                <span className="text-xs text-cl-text-muted font-normal">tCO₂e</span>
              </span>
            </div>
          </div>
          {reductionPercent > 0 && (
            <div className="text-right flex flex-col gap-0.5">
              <span className="text-[11px] font-bold text-cl-text-muted uppercase tracking-wider">
                Projected Reduction
              </span>
              <span className="text-xl font-bold text-cl-success font-mono">
                -{reductionPercent}%
              </span>
            </div>
          )}
        </div>
      </section>

      {/* PROVENANCE MODALS */}
      <CalculationProvenanceModal
        result={selectedResult}
        onClose={() => setSelectedResult(null)}
      />
      <InsightEvidenceModal
        insight={selectedInsight}
        onClose={() => setSelectedInsight(null)}
      />
    </PageContainer>
  );
}
