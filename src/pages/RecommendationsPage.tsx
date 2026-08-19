import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { RecommendationCard } from '@/components/carbon/RecommendationCard';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { carbonService } from '@/services/carbon-service';
import type { Recommendation } from '@/types/recommendation';

type StatusFilter = 'all' | Recommendation['status'];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  useEffect(() => {
    carbonService.getRecommendations().then((data) => {
      setRecommendations(data);
      setIsLoading(false);
    });
  }, []);

  const filtered = recommendations.filter(
    (r) => statusFilter === 'all' || r.status === statusFilter
  );

  const totalImpact = filtered.reduce((sum, r) => sum + r.estimatedImpact, 0);

  const statusTabs: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'new', label: 'New' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'dismissed', label: 'Dismissed' },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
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
      <motion.div variants={item}>
        <div className="flex items-center gap-3 mb-1">
          <Sparkles className="size-6 text-cl-accent" />
          <h1 className="text-2xl font-bold text-cl-text">Recommendations</h1>
        </div>
        <p className="text-sm text-cl-text-secondary">
          Personalized actions to reduce your carbon footprint
        </p>
      </motion.div>

      {/* Impact summary */}
      <motion.div variants={item} className="flex items-center gap-4">
        <Badge variant="success" className="px-3 py-1.5 text-sm">
          Potential savings: {totalImpact} kgCO₂e/month
        </Badge>
        <span className="text-xs text-cl-text-muted">
          {filtered.length} recommendation{filtered.length !== 1 ? 's' : ''}
        </span>
      </motion.div>

      {/* Filter Tabs */}
      <motion.div variants={item} className="flex flex-wrap gap-2">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`shrink-0 whitespace-nowrap px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
              statusFilter === tab.value
                ? 'bg-cl-accent text-cl-text-inverse'
                : 'bg-cl-surface text-cl-text-secondary hover:bg-cl-surface-hover hover:text-cl-text'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Recommendation Cards */}
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((rec) => (
          <motion.div key={rec.id} variants={item}>
            <RecommendationCard recommendation={rec} />
          </motion.div>
        ))}
      </motion.div>

      {filtered.length === 0 && (
        <motion.div variants={item} className="flex flex-col items-center justify-center py-16 text-center">
          <Sparkles className="size-12 text-cl-text-muted mb-4" />
          <h3 className="text-lg font-semibold text-cl-text">No recommendations found</h3>
          <p className="text-sm text-cl-text-secondary mt-1">
            Try changing the filter to see other recommendations.
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}

export { RecommendationsPage };
