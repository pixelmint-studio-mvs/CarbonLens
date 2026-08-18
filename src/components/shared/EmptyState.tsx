import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-4 p-12 text-center', className)}>
      <div className="flex items-center justify-center size-16 rounded-2xl bg-cl-accent-soft">
        <Icon className="size-8 text-cl-accent" />
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold text-cl-text">{title}</h3>
        <p className="text-sm text-cl-text-secondary max-w-sm">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export { EmptyState };
