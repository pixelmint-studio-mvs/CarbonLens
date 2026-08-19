import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Target,
  Plus,
  CheckCircle2,
  Circle,
  Pause,
  Calendar,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { Skeleton } from '@/components/ui/Skeleton';
import { carbonService } from '@/services/carbon-service';
import type { Goal } from '@/types/goal';
import { EMISSION_CATEGORY_LABELS, type EmissionCategory } from '@/types/carbon';

const statusConfig = {
  active: { icon: Circle, variant: 'accent' as const, label: 'Active' },
  completed: { icon: CheckCircle2, variant: 'success' as const, label: 'Completed' },
  paused: { icon: Pause, variant: 'default' as const, label: 'Paused' },
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    carbonService.getGoals().then((data) => {
      setGoals(data);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-40" />
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-48" />
        ))}
      </div>
    );
  }

  const overallProgress =
    goals.length > 0
      ? Math.round(goals.reduce((sum, g) => sum + g.currentProgress, 0) / goals.length)
      : 0;

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6 pb-8"
    >
      {/* Header */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Target className="size-6 text-cl-accent" />
            <h1 className="text-2xl font-bold text-cl-text">Goals</h1>
          </div>
          <p className="text-sm text-cl-text-secondary">
            Set targets and track your progress toward a lower carbon footprint
          </p>
        </div>
        <Button size="sm" icon={<Plus className="size-4" />}>
          Add Goal
        </Button>
      </motion.div>

      {/* Overall Progress */}
      <motion.div variants={item}>
        <Card className="gradient-radial-orange">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-cl-text-secondary uppercase tracking-wider">
                Overall Progress
              </span>
              <span className="text-3xl font-bold text-cl-accent">{overallProgress}%</span>
            </div>
            <Progress value={overallProgress} size="lg" variant="accent" />
            <p className="text-xs text-cl-text-muted mt-3">
              Average across {goals.length} active goal{goals.length !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Goal Cards */}
      <div className="flex flex-col gap-4">
        {goals.map((goal) => {
          const status = statusConfig[goal.status];
          const StatusIcon = status.icon;
          const categoryLabel =
            goal.category === 'overall'
              ? 'Overall'
              : EMISSION_CATEGORY_LABELS[goal.category as EmissionCategory];

          const daysLeft = Math.max(
            0,
            Math.ceil(
              (new Date(goal.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            )
          );

          const progressVariant =
            goal.currentProgress >= 80
              ? ('success' as const)
              : goal.currentProgress >= 50
              ? ('accent' as const)
              : goal.currentProgress >= 25
              ? ('warning' as const)
              : ('danger' as const);

          return (
            <motion.div key={goal.id} variants={item}>
              <Card hover>
                <CardContent className="p-5">
                  <div className="flex flex-col gap-4">
                    {/* Goal Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <h3 className="text-base font-semibold text-cl-text">
                          {goal.title}
                        </h3>
                        <p className="text-xs text-cl-text-secondary line-clamp-2">
                          {goal.description}
                        </p>
                      </div>
                      <Badge variant={status.variant} className="shrink-0">
                        <StatusIcon className="size-3" />
                        {status.label}
                      </Badge>
                    </div>

                    {/* Progress */}
                    <div>
                      <Progress
                        value={goal.currentProgress}
                        variant={progressVariant}
                        size="md"
                        showValue
                        label={`${goal.targetReduction}% reduction target`}
                      />
                    </div>

                    {/* Footer meta */}
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge variant="outline" className="text-[10px]">
                        {categoryLabel}
                      </Badge>
                      <span className="flex items-center gap-1 text-xs text-cl-text-muted">
                        <Calendar className="size-3" />
                        {daysLeft} days left
                      </span>
                    </div>

                    {/* Milestones */}
                    {goal.milestones.length > 0 && (
                      <div className="flex flex-col gap-2 pt-3 border-t border-cl-border-subtle">
                        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-cl-text-muted">
                          Milestones
                        </span>
                        <div className="flex flex-col gap-1.5">
                          {goal.milestones.map((ms) => (
                            <div key={ms.id} className="flex items-center gap-2">
                              {ms.completed ? (
                                <CheckCircle2 className="size-4 text-cl-success shrink-0" />
                              ) : (
                                <Circle className="size-4 text-cl-text-muted shrink-0" />
                              )}
                              <span
                                className={`text-xs ${
                                  ms.completed
                                    ? 'text-cl-text-secondary line-through'
                                    : 'text-cl-text'
                                }`}
                              >
                                {ms.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

export { GoalsPage };
