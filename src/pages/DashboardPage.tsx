import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Flame,
  TrendingDown,
  Zap,
  Calendar,
  Leaf,
  Database,
  Calculator,
  ShieldCheck,
} from 'lucide-react';

import { useCarbonData } from '@/hooks/use-carbon-data';
import { useDataSources } from '@/context/DataSourceContext';
import { useCountUp } from '@/hooks/use-count-up';
import { APP_ROUTES } from '@/config/routes';
import { getGreeting } from '@/lib/utils';
import { mockUser } from '@/data/mock-user';

import { CarbonScore } from '@/components/carbon/CarbonScore';
import { CarbonScoreDetailed } from '@/components/carbon/CarbonScoreDetailed';
import { CarbonTrend } from '@/components/carbon/CarbonTrend';
import { EmissionBreakdown } from '@/components/carbon/EmissionBreakdown';
import { KPICard } from '@/components/carbon/KPICard';
import { PolicyCard } from '@/components/carbon/PolicyCard';
import { WhatIfSimulator } from '@/components/carbon/WhatIfSimulator';
import { CalculationDrawer } from '@/components/carbon/CalculationDrawer';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

import type { Variants } from 'framer-motion';

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32" />)}
      </div>
    </div>
  );
}

function StreakBadge({ streak }: { streak: number }) {
  const animatedStreak = useCountUp({ end: streak, duration: 800 });
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-cl-accent-soft">
      <Flame className="size-4 text-cl-accent" />
      <span className="text-sm font-bold text-cl-accent">{animatedStreak} day streak</span>
    </div>
  );
}

function DashboardPage() {
  const navigate = useNavigate();
  const { data: fallbackData, isLoading } = useCarbonData();
  const {
    hasCompletedSetup,
    totalMonthly,
    scoreBreakdown,
    policyStatus,
    calculations,
    vehicle,
    electricity,
    gas,
    categoryBreakdown
  } = useDataSources();

  const [calculationDrawerOpen, setCalculationDrawerOpen] = useState(false);

  if (isLoading || !fallbackData) return <DashboardSkeleton />;

  const { profile, streaks } = fallbackData;

  // Use dynamic data if available, else fallback to phase 1 mock
  const displayTotal = hasCompletedSetup ? totalMonthly : profile.totalFootprint;
  const score = hasCompletedSetup && scoreBreakdown ? scoreBreakdown.overall : profile.carbonScore;
  const scoreLabel = hasCompletedSetup && scoreBreakdown ? scoreBreakdown.label : profile.scoreLabel;

  // Breakdown format for the chart
  const breakdownData = hasCompletedSetup && Object.keys(categoryBreakdown).length > 0
    ? Object.entries(categoryBreakdown).map(([category, value]) => ({
        category: category as any,
        label: category.charAt(0).toUpperCase() + category.slice(1),
        value: value,
        percentage: Math.round((value / totalMonthly) * 100),
        trend: 0, // Mock trend
      }))
    : profile.breakdown;

  // WhatIf Simulator current amounts
  const currentAmounts = {
    car_travel: vehicle?.estimatedMonthlyDistance || 742,
    electricity: electricity?.currentMonth.unitsConsumed || 486,
    gas_consumption: gas?.currentMonth.consumption || 18.4,
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 pb-8">
      {/* ─── Hero & Connection Strip ─────────────────────────────── */}
      <motion.div variants={item} className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl md:text-3xl font-bold text-cl-text">
              {getGreeting()}, {mockUser.fullName.split(' ')[0]} 👋
            </h1>
            <p className="text-sm text-cl-text-secondary">
              Your Real-Time Carbon Intelligence Dashboard
            </p>
          </div>
          <StreakBadge streak={streaks.currentStreak} />
        </div>

        {!hasCompletedSetup ? (
          <div className="bg-cl-surface-elevated border border-cl-border rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Database className="size-5 text-cl-accent" />
              <div>
                <h3 className="text-sm font-semibold text-cl-text">Unlock Real-Time Intelligence</h3>
                <p className="text-xs text-cl-text-secondary">Connect your data sources for personalized insights.</p>
              </div>
            </div>
            <Button size="sm" onClick={() => navigate(APP_ROUTES.CONNECT)}>Connect Data</Button>
          </div>
        ) : (
          <div className="bg-cl-success-soft border border-cl-success/20 rounded-xl p-3 flex items-center gap-3">
            <Database className="size-4 text-cl-success" />
            <span className="text-xs font-medium text-cl-success">
              Live Data Connected: Parivahan, Electricity, Gas
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto text-cl-success hover:bg-cl-success/20 h-7 text-xs"
              onClick={() => navigate(APP_ROUTES.DATA_SOURCES)}
            >
              Manage Sources
            </Button>
          </div>
        )}
      </motion.div>

      {/* ─── KPI Cards Row ───────────────────────────────── */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KPICard
          title="Total Footprint"
          value={displayTotal / 1000}
          unit="tCO₂e"
          decimals={2}
          trend={-2.4}
          trendLabel="vs last month"
          icon={<Leaf className="size-5" />}
        />
        <KPICard
          title="Carbon Score"
          value={score}
          unit="/100"
          trend={1.2}
          trendLabel="improving"
          icon={<Zap className="size-5" />}
        />
        <KPICard
          title="Activities Logged"
          value={streaks.totalActivities}
          trend={0}
          trendLabel="this month"
          icon={<Calendar className="size-5" />}
        />
        <KPICard
          title="Biggest Source"
          value={breakdownData.length > 0 ? breakdownData[0].percentage : 0}
          unit="%"
          trendLabel={breakdownData.length > 0 ? breakdownData[0].label : ''}
          icon={<TrendingDown className="size-5" />}
        />
      </motion.div>

      {/* ─── Intelligence Row (Score + Breakdown + Policy) ── */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Carbon Score</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center pt-2 pb-6">
            {hasCompletedSetup && scoreBreakdown ? (
              <CarbonScoreDetailed score={scoreBreakdown} className="w-full max-w-xs" />
            ) : (
              <CarbonScore score={score} label={scoreLabel} />
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Emission Breakdown</CardTitle>
            {hasCompletedSetup && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs"
                icon={<Calculator className="size-3.5" />}
                onClick={() => setCalculationDrawerOpen(true)}
              >
                Why this number?
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <EmissionBreakdown data={breakdownData} />
          </CardContent>
        </Card>

        <div className="lg:col-span-1 flex flex-col gap-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-cl-text-secondary">
            Policy Simulation
          </h2>
          {hasCompletedSetup && policyStatus ? (
            <PolicyCard status={policyStatus} />
          ) : (
            <Card className="flex-1 flex items-center justify-center bg-cl-surface-hover border-dashed">
              <div className="text-center p-6 flex flex-col items-center gap-2">
                <ShieldCheck className="size-8 text-cl-text-muted" />
                <p className="text-sm font-medium text-cl-text">Connect data to view policy simulation</p>
              </div>
            </Card>
          )}
        </div>
      </motion.div>

      {/* ─── What-If & Monthly Trend ──────────────────────── */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WhatIfSimulator currentAmounts={currentAmounts} currentTotal={displayTotal} />
        
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Monthly Trend</CardTitle>
              <Badge variant="success">
                <TrendingDown className="size-3" />
                {Math.abs(profile.trend).toFixed(1)}% reduction
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <CarbonTrend data={profile.monthlyTrend} />
          </CardContent>
        </Card>
      </motion.div>

      {/* ─── Calculation Drawer ───────────────────────────── */}
      {calculations.length > 0 && (
        <CalculationDrawer
          open={calculationDrawerOpen}
          onClose={() => setCalculationDrawerOpen(false)}
          result={calculations[0]} // Displaying the highest impact calculation for demo
        />
      )}
    </motion.div>
  );
}

export { DashboardPage };
