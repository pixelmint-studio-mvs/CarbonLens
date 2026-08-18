import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ArrowRight, TrendingDown } from 'lucide-react';
import type { Recommendation } from '@/types/recommendation';
import { EMISSION_CATEGORY_LABELS } from '@/types/carbon';

interface RecommendationCardProps {
  recommendation: Recommendation;
  compact?: boolean;
  className?: string;
}

const difficultyColors = {
  easy: 'success' as const,
  medium: 'warning' as const,
  hard: 'danger' as const,
};

function RecommendationCard({ recommendation, compact = false, className }: RecommendationCardProps) {
  return (
    <Card hover className={cn('group', className)}>
      <CardContent className={compact ? 'p-4' : 'p-5'}>
        <div className="flex flex-col gap-3">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h4 className="text-sm font-semibold text-cl-text group-hover:text-cl-accent transition-colors">
                {recommendation.title}
              </h4>
              {!compact && (
                <p className="text-xs text-cl-text-secondary line-clamp-2">
                  {recommendation.description}
                </p>
              )}
            </div>
            <Badge variant={difficultyColors[recommendation.difficulty]}>
              {recommendation.difficulty}
            </Badge>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge variant="outline">
                {EMISSION_CATEGORY_LABELS[recommendation.category]}
              </Badge>
              <div className="flex items-center gap-1 text-cl-success">
                <TrendingDown className="size-3" />
                <span className="text-xs font-semibold">
                  {recommendation.estimatedImpact} kgCO₂e/mo
                </span>
              </div>
            </div>
            {!compact && (
              <Button variant="ghost" size="sm">
                Start
                <ArrowRight className="size-3.5" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export { RecommendationCard };
