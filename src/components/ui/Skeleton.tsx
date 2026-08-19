import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'rect' | 'circle' | 'text';
}

function Skeleton({ className, variant = 'rect' }: SkeletonProps) {
  return (
    <div
      className={cn(
        'bg-cl-surface-elevated animate-shimmer',
        'bg-gradient-to-r from-cl-surface-elevated via-cl-surface-hover to-cl-surface-elevated',
        'bg-[length:200%_100%]',
        variant === 'circle' && 'rounded-full',
        variant === 'rect' && 'rounded-lg',
        variant === 'text' && 'rounded-md h-4',
        className
      )}
      aria-hidden="true"
    />
  );
}

export { Skeleton };
