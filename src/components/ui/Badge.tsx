import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'accent' | 'success' | 'warning' | 'danger' | 'outline';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-cl-surface-elevated text-cl-text-secondary',
  accent: 'bg-cl-accent-soft text-cl-accent',
  success: 'bg-cl-success-soft text-cl-success',
  warning: 'bg-cl-warning-soft text-cl-warning',
  danger: 'bg-cl-danger-soft text-cl-danger',
  outline: 'bg-transparent border border-cl-border text-cl-text-secondary',
};

function Badge({ variant = 'default', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-[2px]',
        'transition-colors duration-200',
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge, type BadgeProps };
