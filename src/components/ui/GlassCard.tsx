import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  strong?: boolean;
}

const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, strong = false, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        strong ? 'glass-strong' : 'glass',
        'rounded-[2px] transition-colors',
        className
      )}
      {...props}
    />
  )
);

GlassCard.displayName = 'GlassCard';
export { GlassCard };
