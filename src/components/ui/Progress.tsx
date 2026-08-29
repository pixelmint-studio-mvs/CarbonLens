import { cn } from '@/lib/utils';

interface ProgressProps {
  value: number;       // 0-100
  max?: number;
  label?: string;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'accent' | 'success' | 'warning' | 'danger';
  className?: string;
}

const sizeStyles = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

const variantStyles = {
  accent: 'bg-cl-accent',
  success: 'bg-cl-success',
  warning: 'bg-cl-warning',
  danger: 'bg-cl-danger',
};

function Progress({
  value,
  max = 100,
  label,
  showValue = false,
  size = 'md',
  variant = 'accent',
  className,
}: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && (
            <span className="text-xs font-medium text-cl-text-secondary">{label}</span>
          )}
          {showValue && (
            <span className="text-xs font-semibold text-cl-text-secondary">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      <div
        className={cn('w-full rounded-[2px] bg-cl-surface-elevated overflow-hidden', sizeStyles[size])}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || 'Progress'}
      >
        <div
          className={cn(
            'h-full rounded-[2px] transition-all duration-600 ease-out',
            variantStyles[variant]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export { Progress, type ProgressProps };
