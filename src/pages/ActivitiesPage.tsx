import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Car,
  Zap,
  Trash2,
  MoreHorizontal,
  Plus,
  Calendar,
  ArrowUpDown,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { carbonService } from '@/services/carbon-service';
import type { CarbonActivity, EmissionCategory } from '@/types/carbon';
import { EMISSION_CATEGORY_LABELS, EMISSION_CATEGORY_COLORS } from '@/types/carbon';

const categoryIcons: Record<EmissionCategory, LucideIcon> = {
  transport: Car,
  energy: Zap,
  waste: Trash2,
  other: MoreHorizontal,
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

type FilterCategory = 'all' | EmissionCategory;

function ActivitiesPage() {
  const [activities, setActivities] = useState<CarbonActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<FilterCategory>('all');
  const [sortDesc, setSortDesc] = useState(true);

  useEffect(() => {
    carbonService.getActivities().then((data) => {
      setActivities(data);
      setIsLoading(false);
    });
  }, []);

  const filtered = activities
    .filter((a) => filter === 'all' || a.category === filter)
    .sort((a, b) => {
      const cmp = new Date(a.date).getTime() - new Date(b.date).getTime();
      return sortDesc ? -cmp : cmp;
    });

  const tabs: { value: FilterCategory; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'transport', label: 'Transport' },
    { value: 'energy', label: 'Energy' },
    { value: 'waste', label: 'Waste' },
    { value: 'other', label: 'Other' },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-full" />
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );
  }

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
          <h1 className="text-2xl font-bold text-cl-text">Activities</h1>
          <p className="text-sm text-cl-text-secondary">Track and review your carbon-emitting activities</p>
        </div>
        <Button size="sm" icon={<Plus className="size-4" />}>
          Log Activity
        </Button>
      </motion.div>

      {/* Filters */}
      <motion.div variants={item} className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`shrink-0 whitespace-nowrap px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
              filter === tab.value
                ? 'bg-cl-accent text-cl-text-inverse'
                : 'bg-cl-surface text-cl-text-secondary hover:bg-cl-surface-hover hover:text-cl-text'
            }`}
          >
            {tab.label}
          </button>
        ))}
        <div className="ml-auto">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSortDesc(!sortDesc)}
            icon={<ArrowUpDown className="size-3.5" />}
          >
            {sortDesc ? 'Newest first' : 'Oldest first'}
          </Button>
        </div>
      </motion.div>

      {/* Activity List */}
      <motion.div variants={item}>
        <Card>
          <CardHeader>
            <CardTitle>Activity Log ({filtered.length})</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col divide-y divide-cl-border-subtle">
            {filtered.map((activity) => {
              const Icon = categoryIcons[activity.category];
              return (
                <motion.div
                  key={activity.id}
                  variants={item}
                  className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                >
                  {/* Category Icon */}
                  <div
                    className="flex items-center justify-center size-10 rounded-xl shrink-0"
                    style={{
                      backgroundColor: `color-mix(in oklch, ${EMISSION_CATEGORY_COLORS[activity.category]} 15%, transparent)`,
                    }}
                  >
                    <Icon
                      className="size-5"
                      style={{ color: EMISSION_CATEGORY_COLORS[activity.category] }}
                    />
                  </div>

                  {/* Details */}
                  <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                    <span className="text-sm font-semibold text-cl-text truncate">
                      {activity.description}
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">
                        {EMISSION_CATEGORY_LABELS[activity.category]}
                      </Badge>
                      <span className="text-xs text-cl-text-muted flex items-center gap-1">
                        <Calendar className="size-3" />
                        {new Date(activity.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Amount & CO₂e */}
                  <div className="flex flex-col items-end gap-0.5 shrink-0">
                    <span className="text-sm font-bold text-cl-text">
                      {activity.estimatedCo2e.toFixed(1)} kgCO₂e
                    </span>
                    <span className="text-xs text-cl-text-muted">
                      {activity.amount} {activity.unit}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

export { ActivitiesPage };
