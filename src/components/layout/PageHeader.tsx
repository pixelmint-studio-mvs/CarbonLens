import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ title, description, icon, badge, actions, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-cl-border/60', className)}>
      <div className="flex flex-col gap-1 min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          {icon}
          <h1 className="text-2xl md:text-3xl font-bold text-cl-text tracking-tight">{title}</h1>
          {badge}
        </div>
        {description && (
          <p className="text-sm text-cl-text-secondary leading-relaxed max-w-3xl">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">{actions}</div>
      )}
    </header>
  );
}
