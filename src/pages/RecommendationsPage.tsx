import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { RecommendationCard } from '@/components/carbon/RecommendationCard';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import type { RecommendationStatus } from '@/domain/models/Recommendation';
import { useRawData } from '@/contexts/RawDataContext';
import { WhatIfSimulator } from '@/components/calculation/WhatIfSimulator';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';

type StatusFilter = 'ALL' | RecommendationStatus;

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

function RecommendationsPage() {
  const { recommendations, intelligence } = useRawData();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  const filtered = recommendations.filter(
    (r) => statusFilter === 'ALL' || r.status === statusFilter
  );

  const totalImpact = filtered.reduce((sum, r) => sum + r.estimatedImpact, 0);

  const statusTabs: { value: StatusFilter; label: string }[] = [
    { value: 'ALL', label: 'All' },
    { value: 'NEW', label: 'New' },
    { value: 'ACCEPTED', label: 'Accepted' },
    { value: 'COMPLETED', label: 'Completed' },
    { value: 'DISMISSED', label: 'Dismissed' },
  ];

  // No loading state needed since RawDataContext computes synchronously in memory for now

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
          title="Recommendations"
          description="Personalized actions to reduce your carbon footprint"
          actions={
            <div className="flex items-center gap-3">
              <Badge variant="success" className="px-3 py-1.5 text-xs font-semibold font-mono">
                Potential savings: {totalImpact} kgCO₂e/mo
              </Badge>
              <span className="text-xs font-medium text-cl-text-secondary px-2.5 py-1 rounded-[2px] bg-cl-surface border border-cl-border">
                {filtered.length} recommendation{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>
          }
        />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          
          {/* Left Column: Recommendations */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <h2 className="text-lg font-bold text-cl-text">Your Action Plan</h2>
            
            {/* Filter Tabs */}
            <motion.div variants={item} className="flex flex-wrap gap-2">
              {statusTabs.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => setStatusFilter(tab.value)}
                  className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 text-xs font-semibold rounded-[2px] transition-all cursor-pointer ${
                    statusFilter === tab.value
                      ? 'bg-cl-text text-cl-surface shadow-xs'
                      : 'bg-cl-surface border border-cl-border text-cl-text-secondary hover:bg-cl-bg-alt hover:text-cl-text'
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
              <motion.div variants={item} className="flex flex-col items-center justify-center py-16 text-center bg-cl-surface border border-cl-border rounded-[2px]">
                <Sparkles className="size-10 text-cl-text-muted mb-3" />
                <h3 className="text-base font-bold text-cl-text">No recommendations found</h3>
                <p className="text-xs text-cl-text-secondary mt-1">
                  Try changing the filter or log more activities.
                </p>
              </motion.div>
            )}
          </div>

          {/* Right Column: Simulator */}
          <div className="lg:col-span-1">
             <div className="sticky top-24">
               <WhatIfSimulator />
             </div>
          </div>
        </div>


      </motion.div>
    </PageContainer>
  );
}

export { RecommendationsPage };
