import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-cl-accent text-cl-text-inverse hover:bg-cl-accent-hover shadow-glow-sm hover:shadow-glow active:scale-[0.97]',
  secondary:
    'bg-cl-surface-elevated text-cl-text border border-cl-border hover:bg-cl-surface-hover active:scale-[0.97]',
  ghost:
    'bg-transparent text-cl-text-secondary hover:text-cl-text hover:bg-cl-surface-hover active:scale-[0.97]',
  danger:
    'bg-cl-danger text-white hover:brightness-110 active:scale-[0.97]',
  outline:
    'bg-transparent text-cl-accent border border-cl-accent hover:bg-cl-accent-soft active:scale-[0.97]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-[2px] gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-[2px] gap-2',
  lg: 'px-8 py-3.5 text-base rounded-[2px] gap-2.5',
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      icon,
      iconPosition = 'left',
      className,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-semibold transition-all duration-200 cursor-pointer',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <Loader2 className="size-4 animate-spin" />
        )}
        {!isLoading && icon && iconPosition === 'left' && icon}
        {children}
        {!isLoading && icon && iconPosition === 'right' && icon}
      </button>
    );
  }
);

Button.displayName = 'Button';
export { Button, type ButtonProps };
