import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Lightbulb,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { carbonService } from '@/services/carbon-service';
import type { CarbonInsight } from '@/types/carbon';
import { EMISSION_CATEGORY_LABELS } from '@/types/carbon';

const typeConfig = {
  positive: {
    icon: TrendingDown,
    variant: 'success' as const,
    label: 'Positive',
    border: 'border-l-cl-success',
  },
  negative: {
    icon: TrendingUp,
    variant: 'danger' as const,
    label: 'Attention',
    border: 'border-l-cl-danger',
  },
  neutral: {
    icon: AlertCircle,
    variant: 'default' as const,
    label: 'Info',
    border: 'border-l-cl-info',
  },
  suggestion: {
    icon: Sparkles,
    variant: 'accent' as const,
    label: 'Suggestion',
    border: 'border-l-cl-accent',
  },
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

function InsightsPage() {
  const [insights, setInsights] = useState<CarbonInsight[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    carbonService.getInsights().then((data) => {
      setInsights(data);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-48" />
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    );
  }

  // Group by priority
  const highPriority = insights.filter((i) => i.priority === 'high');
  const mediumPriority = insights.filter((i) => i.priority === 'medium');
  const lowPriority = insights.filter((i) => i.priority === 'low');

  const renderInsight = (insight: CarbonInsight) => {
    const config = typeConfig[insight.type];
    const Icon = config.icon;

    return (
      <motion.div key={insight.id} variants={item}>
        <Card className={`border-l-4 ${config.border}`}>
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center size-10 rounded-xl bg-cl-surface-elevated shrink-0">
                <Icon className="size-5 text-cl-text-secondary" />
              </div>
              <div className="flex flex-col gap-2 flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-cl-text">
                    {insight.title}
                  </h3>
                  <Badge variant={config.variant} className="shrink-0">
                    {config.label}
                  </Badge>
                </div>
                <p className="text-xs text-cl-text-secondary leading-relaxed">
                  {insight.description}
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <Badge variant="outline" className="text-[10px]">
                    {EMISSION_CATEGORY_LABELS[insight.category]}
                  </Badge>
                  {insight.impact && (
                    <span className="text-xs font-semibold text-cl-text-muted">
                      Impact: {insight.impact} kgCO₂e
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  const renderSection = (title: string, items: CarbonInsight[]) => {
    if (items.length === 0) return null;
    return (
      <motion.div variants={item} className="flex flex-col gap-3">
        <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-cl-text-muted px-1">
          {title}
        </h2>
        <div className="flex flex-col gap-3">
          {items.map(renderInsight)}
        </div>
      </motion.div>
    );
  };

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
          <Lightbulb className="size-6 text-cl-accent" />
          <h1 className="text-2xl font-bold text-cl-text">Insights</h1>
        </div>
        <p className="text-sm text-cl-text-secondary">
          AI-powered analysis of your carbon footprint patterns
        </p>
      </motion.div>

      {/* Summary Card */}
      <motion.div variants={item}>
        <Card className="bg-gradient-to-r from-cl-surface to-cl-bg">
          <CardContent className="p-6">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <span className="text-2xl font-bold text-cl-danger">{highPriority.length}</span>
                <p className="text-xs text-cl-text-muted mt-1">High Priority</p>
              </div>
              <div>
                <span className="text-2xl font-bold text-cl-warning">{mediumPriority.length}</span>
                <p className="text-xs text-cl-text-muted mt-1">Medium</p>
              </div>
              <div>
                <span className="text-2xl font-bold text-cl-success">{lowPriority.length}</span>
                <p className="text-xs text-cl-text-muted mt-1">Low</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Insight Groups */}
      {renderSection('🔴 High Priority', highPriority)}
      {renderSection('🟡 Medium Priority', mediumPriority)}
      {renderSection('🟢 Low Priority', lowPriority)}
    </motion.div>
  );
}

export { InsightsPage };
