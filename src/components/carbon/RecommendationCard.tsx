import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ArrowRight, TrendingDown, CheckCircle2, X } from 'lucide-react';
import type { EvidenceBasedRecommendation } from '@/domain/models/Recommendation';
import { EMISSION_CATEGORY_LABELS } from '@/types/carbon';
import { useRawData } from '@/contexts/RawDataContext';

interface RecommendationCardProps {
  recommendation: EvidenceBasedRecommendation;
  compact?: boolean;
  className?: string;
}

function RecommendationCard({ recommendation, compact = false, className }: RecommendationCardProps) {
  const { updateRecommendationStatus } = useRawData();
  
  const handleAccept = () => updateRecommendationStatus(recommendation.id, 'ACCEPTED');
  const handleDismiss = () => updateRecommendationStatus(recommendation.id, 'DISMISSED');
  const handleComplete = () => updateRecommendationStatus(recommendation.id, 'COMPLETED');

  return (
    <Card hover className={cn('group h-full flex flex-col', className)}>
      <CardContent className={cn('flex flex-col flex-1 gap-4', compact ? 'p-4' : 'p-5')}>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h4 className="text-sm font-semibold text-cl-text group-hover:text-cl-accent transition-colors">
              {recommendation.title}
            </h4>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                {EMISSION_CATEGORY_LABELS[recommendation.category]}
              </Badge>
              {recommendation.confidence === 'HIGH' && (
                <span className="text-[10px] text-cl-success font-medium flex items-center gap-1">
                  High Confidence
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 text-cl-success whitespace-nowrap bg-cl-success/10 px-2 py-1 rounded-[2px]">
            <TrendingDown className="size-3" />
            <span className="text-xs font-bold">
              {recommendation.estimatedImpact} {recommendation.impactUnit}
            </span>
          </div>
        </div>

        {/* Content */}
        {!compact && (
          <div className="flex flex-col gap-3 flex-1 text-xs">
            <div className="bg-cl-danger/10 text-cl-danger-hover p-2.5 rounded-[2px] border border-cl-danger/20">
              <span className="font-semibold block mb-0.5">Problem</span>
              {recommendation.problem}
            </div>
            
            <div className="bg-cl-surface border border-cl-border p-2.5 rounded-[2px] text-cl-text-secondary">
              <span className="font-semibold block text-cl-text mb-0.5">Evidence</span>
              {recommendation.evidence}
            </div>

            <div className="bg-cl-accent/10 text-cl-accent-hover p-2.5 rounded-[2px] border border-cl-accent/20">
              <span className="font-semibold block mb-0.5">Recommended Action</span>
              {recommendation.recommendedAction}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        {!compact && (
          <div className="flex items-center justify-end gap-2 mt-2 pt-2 border-t border-cl-border">
            {recommendation.status === 'NEW' && (
              <>
                <Button variant="ghost" size="sm" onClick={handleDismiss} className="text-cl-text-muted hover:text-cl-danger">
                  <X className="size-3.5 mr-1" />
                  Dismiss
                </Button>
                <Button variant="primary" size="sm" onClick={handleAccept}>
                  Accept
                  <ArrowRight className="size-3.5 ml-1" />
                </Button>
              </>
            )}
            
            {recommendation.status === 'ACCEPTED' && (
              <Button variant="success" size="sm" onClick={handleComplete}>
                <CheckCircle2 className="size-3.5 mr-1" />
                Mark Completed
              </Button>
            )}
            
            {recommendation.status === 'COMPLETED' && (
              <span className="text-xs font-semibold text-cl-success flex items-center gap-1">
                <CheckCircle2 className="size-3.5" />
                Completed
              </span>
            )}

            {recommendation.status === 'DISMISSED' && (
              <span className="text-xs font-medium text-cl-text-muted">
                Dismissed
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export { RecommendationCard };
