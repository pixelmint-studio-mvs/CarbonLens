import { cn } from '@/lib/utils';

interface SeparatorProps {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
  label?: string;
}

function Separator({ className, orientation = 'horizontal', label }: SeparatorProps) {
  if (label) {
    return (
      <div className={cn('flex items-center gap-4', className)}>
        <div className="flex-1 h-px bg-cl-border-subtle" />
        <span className="text-xs font-medium text-cl-text-muted uppercase tracking-wider">
          {label}
        </span>
        <div className="flex-1 h-px bg-cl-border-subtle" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        orientation === 'horizontal' ? 'w-full h-px' : 'h-full w-px',
        'bg-cl-border-subtle',
        className
      )}
      role="separator"
      aria-orientation={orientation}
    />
  );
}

export { Separator };
