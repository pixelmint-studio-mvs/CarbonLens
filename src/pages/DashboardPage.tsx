import { motion } from 'framer-motion';
import {
  Flame,
  TrendingDown,
  Zap,
  Calendar,
  ArrowRight,
  Leaf,
} from 'lucide-react';
import { useCarbonData } from '@/hooks/use-carbon-data';
import { useCountUp } from '@/hooks/use-count-up';
import { CarbonScore } from '@/components/carbon/CarbonScore';
import { CarbonTrend } from '@/components/carbon/CarbonTrend';
import { EmissionBreakdown } from '@/components/carbon/EmissionBreakdown';
import { KPICard } from '@/components/carbon/KPICard';
import { RecommendationCard } from '@/components/carbon/RecommendationCard';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { mockUser } from '@/data/mock-user';
import { mockRecommendations } from '@/data/mock-recommendations';
import { getGreeting } from '@/lib/utils';

import type { Variants } from 'framer-motion';

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton variant="text" className="w-48" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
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
  const { data, isLoading } = useCarbonData();

  if (isLoading || !data) {
    return <DashboardSkeleton />;
  }

  const { profile, insights, streaks } = data;
  const topRecommendations = mockRecommendations.slice(0, 3);

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6 pb-8"
    >
      {/* ─── Hero / Greeting ─────────────────────────────── */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-3xl font-bold text-cl-text">
            {getGreeting()}, {mockUser.fullName.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-cl-text-secondary">
            Here's your carbon footprint overview for this month
          </p>
        </div>
        <StreakBadge streak={streaks.currentStreak} />
      </motion.div>

      {/* ─── KPI Cards Row ───────────────────────────────── */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 min-w-0">
        <KPICard
          title="Total Footprint"
          value={profile.totalFootprint / 1000}
          unit="tCO₂e"
          decimals={2}
          trend={profile.trend}
          trendLabel="vs last month"
          icon={<Leaf className="size-5" />}
        />
        <KPICard
          title="Carbon Score"
          value={profile.carbonScore}
          unit="/100"
          trend={-3.2}
          trendLabel="improving"
          icon={<Zap className="size-5" />}
        />
        <KPICard
          title="Activities Logged"
          value={streaks.totalActivities}
          trend={-12}
          trendLabel="this month"
          icon={<Calendar className="size-5" />}
        />
        <KPICard
          title="Biggest Source"
          value={profile.breakdown[0].percentage}
          unit="%"
          trend={profile.breakdown[0].trend}
          trendLabel="transportation"
          icon={<TrendingDown className="size-5" />}
        />
      </motion.div>

      {/* ─── Score + Breakdown Row ────────────────────────── */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-5 gap-6 min-w-0">
        {/* Carbon Score */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Carbon Score</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center py-6">
            <CarbonScore score={profile.carbonScore} label={profile.scoreLabel} />
          </CardContent>
        </Card>

        {/* Emission Breakdown */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Emission Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <EmissionBreakdown data={profile.breakdown} />
          </CardContent>
        </Card>
      </motion.div>

      {/* ─── Monthly Trend Chart ─────────────────────────── */}
      <motion.div variants={item}>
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

      {/* ─── Insights ────────────────────────────────────── */}
      <motion.div variants={item}>
        <Card>
          <CardHeader>
            <CardTitle>Latest Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              {insights.map((insight) => {
                const typeColors = {
                  positive: 'success' as const,
                  negative: 'danger' as const,
                  neutral: 'default' as const,
                  suggestion: 'accent' as const,
                };
                return (
                  <div
                    key={insight.id}
                    className="flex items-start gap-3 p-3 rounded-lg bg-cl-bg hover:bg-cl-surface-hover transition-colors"
                  >
                    <Badge variant={typeColors[insight.type]} className="mt-0.5 shrink-0">
                      {insight.type}
                    </Badge>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-sm font-semibold text-cl-text">
                        {insight.title}
                      </span>
                      <span className="text-xs text-cl-text-secondary line-clamp-2">
                        {insight.description}
                      </span>
                    </div>
                    {insight.impact && (
                      <span className="text-xs font-semibold text-cl-text-muted whitespace-nowrap ml-auto">
                        {insight.impact} kgCO₂e
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ─── Top Recommendations ─────────────────────────── */}
      <motion.div variants={item}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-cl-text-secondary">
            Recommended Actions
          </h2>
          <Button variant="ghost" size="sm">
            View all <ArrowRight className="size-3.5" />
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 min-w-0">
          {topRecommendations.map((rec) => (
            <RecommendationCard key={rec.id} recommendation={rec} />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

export { DashboardPage };
