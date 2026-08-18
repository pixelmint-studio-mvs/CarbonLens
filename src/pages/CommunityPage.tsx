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

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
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
    <Card hover>
      <CardContent className="p-5 flex flex-col items-center gap-2 text-center">
        <div className="flex items-center justify-center size-10 rounded-xl bg-cl-accent-soft">
          <Icon className="size-5 text-cl-accent" />
        </div>
        <span className="text-2xl font-bold text-cl-text">{animated}</span>
        <span className="text-xs font-medium text-cl-text-muted">{label}</span>
      </CardContent>
    </Card>
  );
}

function CommunityPage() {
  const stats = mockCommunityStats;
  const challenges = mockChallenges;

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6 pb-8"
    >
      {/* Header */}
      <motion.div variants={item}>
        <div className="flex items-center gap-3 mb-1">
          <Users className="size-6 text-cl-accent" />
          <h1 className="text-2xl font-bold text-cl-text">Community</h1>
        </div>
        <p className="text-sm text-cl-text-secondary">
          Join others in reducing carbon emissions together
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Members" value={stats.totalMembers} />
        <StatCard icon={Leaf} label="Total CO₂ Saved (kg)" value={stats.totalCO2Saved} />
        <StatCard icon={Target} label="Active Goals" value={stats.activeGoals} />
        <Card hover>
          <CardContent className="p-5 flex flex-col items-center gap-2 text-center">
            <div className="flex items-center justify-center size-10 rounded-xl bg-cl-success-soft">
              <Flame className="size-5 text-cl-success" />
            </div>
            <span className="text-sm font-bold text-cl-text">{stats.topAction}</span>
            <span className="text-xs font-medium text-cl-text-muted">Top Action</span>
          </CardContent>
        </Card>
      </motion.div>

      {/* Leaderboard */}
      <motion.div variants={item}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Trophy className="size-4 text-cl-accent" />
              <CardTitle>Weekly Leaderboard</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col divide-y divide-cl-border-subtle">
            {stats.weeklyLeaderboard.map((entry, idx) => {
              const RankIcon = rankIcons[idx];
              return (
                <div
                  key={entry.rank}
                  className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0"
                >
                  {/* Rank */}
                  <div className="flex items-center justify-center size-8 shrink-0">
                    {RankIcon ? (
                      <RankIcon
                        className={`size-5 ${
                          idx === 0
                            ? 'text-yellow-400'
                            : idx === 1
                            ? 'text-gray-400'
                            : 'text-amber-600'
                        }`}
                      />
                    ) : (
                      <span className="text-sm font-bold text-cl-text-muted">
                        #{entry.rank}
                      </span>
                    )}
                  </div>

                  {/* Avatar */}
                  <div className="size-9 rounded-full bg-cl-surface-elevated flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-cl-text-secondary">
                      {entry.displayName.charAt(0).toUpperCase()}
                    </span>
                  </div>

                  {/* Name & Streak */}
                  <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                    <span className="text-sm font-semibold text-cl-text truncate">
                      {entry.displayName}
                    </span>
                    <span className="text-xs text-cl-text-muted flex items-center gap-1">
                      <Flame className="size-3 text-cl-accent" />
                      {entry.streak} day streak
                    </span>
                  </div>

                  {/* CO₂ saved */}
                  <div className="text-right shrink-0">
                    <span className="text-sm font-bold text-cl-success">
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
        <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-cl-text-muted mb-3">
          Active Challenges
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {challenges.map((challenge) => {
            const progress = Math.round(
              (challenge.currentCO2 / challenge.targetCO2) * 100
            );
            return (
              <motion.div key={challenge.id} variants={item}>
                <Card hover glow>
                  <CardContent className="p-5 flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-cl-text">
                          {challenge.title}
                        </h3>
                        <p className="text-xs text-cl-text-secondary mt-1 line-clamp-2">
                          {challenge.description}
                        </p>
                      </div>
                      <Badge variant="accent">{challenge.status}</Badge>
                    </div>

                    <Progress
                      value={progress}
                      variant="success"
                      size="md"
                      showValue
                      label={`${formatNumber(challenge.currentCO2)} / ${formatNumber(challenge.targetCO2)} kgCO₂e`}
                    />

                    <div className="flex items-center gap-4 text-xs text-cl-text-muted">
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
  );
}

export { CommunityPage };
