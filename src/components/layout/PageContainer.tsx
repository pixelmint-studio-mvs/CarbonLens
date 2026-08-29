import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageContainerProps {
  children: ReactNode;
  className?: string;
  size?: 'default' | 'narrow' | 'wide' | 'fluid';
}

export function PageContainer({ children, className, size = 'default' }: PageContainerProps) {
  const sizeClasses = {
    narrow: 'max-w-3xl',
    default: 'max-w-[1400px]',
    wide: 'max-w-[1600px]',
    fluid: 'max-w-full',
  };

  return (
    <div
      className={cn(
        'w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 md:pb-8 flex flex-col gap-6 md:gap-8',
        sizeClasses[size],
        className
      )}
    >
      {children}
    </div>
  );
}
