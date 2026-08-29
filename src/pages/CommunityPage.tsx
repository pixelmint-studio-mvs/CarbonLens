import { motion } from 'framer-motion';
import {
  Users,
  Trophy,
  Leaf,
  Target,
  Flame,
  Crown,
  Medal,
  Award,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { useCountUp } from '@/hooks/use-count-up';
import { mockCommunityStats, mockChallenges } from '@/data/mock-community';
import { formatNumber } from '@/lib/utils';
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

const rankIcons = [Crown, Medal, Award];

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: number;
}) {
  const animated = useCountUp({ end: value, duration: 1000 });
  return (
    <Card hover className="rounded-[2px] border border-cl-border shadow-xs">
      <CardContent className="p-5 flex flex-col items-center gap-1.5 text-center">
        <div className="flex items-center justify-center size-9 rounded-[2px] border border-cl-border bg-cl-accent-soft">
          <Icon className="size-4.5 text-cl-accent" />
        </div>
        <span className="text-2xl font-bold text-cl-text font-mono">{animated}</span>
        <span className="text-[11px] font-semibold text-cl-text-muted uppercase tracking-wider">{label}</span>
      </CardContent>
    </Card>
  );
}

function CommunityPage() {
  const stats = mockCommunityStats;
  const challenges = mockChallenges;

  return (
    <PageContainer>
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-6 md:gap-8"
      >
        {/* Header */}
        <PageHeader
          title="Community Initiatives"
          description="Join others in reducing carbon emissions together"
        />

        {/* Stats Grid */}
        <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Users} label="Total Members" value={stats.totalMembers} />
          <StatCard icon={Leaf} label="CO₂ Saved (kg)" value={stats.totalCO2Saved} />
          <StatCard icon={Target} label="Active Goals" value={stats.activeGoals} />
          <Card hover className="rounded-[2px] border border-cl-border shadow-xs">
            <CardContent className="p-5 flex flex-col items-center gap-1.5 text-center">
              <div className="flex items-center justify-center size-9 rounded-[2px] border border-cl-border bg-cl-success-soft">
                <Flame className="size-4.5 text-cl-success" />
              </div>
              <span className="text-sm font-bold text-cl-text mt-1">{stats.topAction}</span>
              <span className="text-[11px] font-semibold text-cl-text-muted uppercase tracking-wider">Top Action</span>
            </CardContent>
          </Card>
        </motion.div>

        {/* Leaderboard */}
        <motion.div variants={item}>
          <Card className="rounded-[2px] border border-cl-border shadow-xs">
            <CardHeader className="p-5 border-b border-cl-border">
              <div className="flex items-center gap-2">
                <Trophy className="size-4.5 text-cl-accent" />
                <CardTitle className="text-base font-bold">Weekly Leaderboard</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-5 flex flex-col divide-y divide-cl-border">
              {stats.weeklyLeaderboard.map((entry, idx) => {
                const RankIcon = rankIcons[idx];
                return (
                  <div
                    key={entry.rank}
                    className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0"
                  >
                    {/* Rank */}
                    <div className="flex items-center justify-center size-7 shrink-0">
                      {RankIcon ? (
                        <RankIcon
                          className={`size-4.5 ${
                            idx === 0
                              ? 'text-yellow-500'
                              : idx === 1
                              ? 'text-gray-400'
                              : 'text-amber-600'
                          }`}
                        />
                      ) : (
                        <span className="text-xs font-bold text-cl-text-muted font-mono">
                          #{entry.rank}
                        </span>
                      )}
                    </div>

                    {/* Avatar */}
                    <div className="size-8 rounded-[2px] bg-cl-bg-alt border border-cl-border flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-cl-text-secondary">
                        {entry.displayName.charAt(0).toUpperCase()}
                      </span>
                    </div>

                    {/* Name & Streak */}
                    <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                      <span className="text-sm font-bold text-cl-text truncate">
                        {entry.displayName}
                      </span>
                      <span className="text-xs text-cl-text-muted flex items-center gap-1">
                        <Flame className="size-3 text-cl-accent" />
                        {entry.streak} day streak
                      </span>
                    </div>

                    {/* CO₂ saved */}
                    <div className="text-right shrink-0">
                      <span className="text-sm font-bold text-cl-success font-mono">
                        {entry.co2Saved} kg
                      </span>
                      <p className="text-[10px] text-cl-text-muted">CO₂ saved</p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>

        {/* Active Challenges */}
        <motion.div variants={item}>
          <h2 className="text-xs font-bold uppercase tracking-wider text-cl-text-muted mb-3">
            Active Challenges
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {challenges.map((challenge) => {
              const progress = Math.round(
                (challenge.currentCO2 / challenge.targetCO2) * 100
              );
              return (
                <motion.div key={challenge.id} variants={item}>
                  <Card hover className="rounded-[2px] border border-cl-border shadow-xs">
                    <CardContent className="p-5 flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-bold text-cl-text">
                            {challenge.title}
                          </h3>
                          <p className="text-xs text-cl-text-secondary mt-0.5 line-clamp-2">
                            {challenge.description}
                          </p>
                        </div>
                        <Badge variant="accent" className="text-[10px]">{challenge.status}</Badge>
                      </div>

                      <Progress
                        value={progress}
                        variant="success"
                        size="md"
                        showValue
                        label={`${formatNumber(challenge.currentCO2)} / ${formatNumber(challenge.targetCO2)} kgCO₂e`}
                      />

                      <div className="flex items-center gap-4 text-xs text-cl-text-muted pt-1">
                        <span className="flex items-center gap-1">
                          <Users className="size-3" />
                          {formatNumber(challenge.participants)} participants
                        </span>
                        <span>
                          Ends{' '}
                          {new Date(challenge.endDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </PageContainer>
  );
}

export { CommunityPage };
