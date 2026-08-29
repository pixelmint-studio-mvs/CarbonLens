import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

function Logo({ size = 'md', showText = true, className }: LogoProps) {
  const sizes = {
    sm: { icon: 24, text: 'text-base' },
    md: { icon: 32, text: 'text-xl' },
    lg: { icon: 40, text: 'text-2xl' },
  };

  const { icon, text } = sizes[size];

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      {/* CarbonLens Logo Mark — Abstract lens/carbon ring */}
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Outer ring */}
        <circle
          cx="20"
          cy="20"
          r="17"
          stroke="url(#logo-gradient)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="6 3"
        />
        {/* Inner ring — carbon atom reference */}
        <circle
          cx="20"
          cy="20"
          r="10"
          stroke="url(#logo-gradient)"
          strokeWidth="2"
          opacity="0.7"
        />
        {/* Center dot — lens focal point */}
        <circle cx="20" cy="20" r="3.5" fill="url(#logo-gradient)" />
        {/* Orbital elements */}
        <circle cx="20" cy="6" r="2" fill="url(#logo-gradient)" opacity="0.8" />
        <circle cx="32" cy="26" r="1.5" fill="url(#logo-gradient)" opacity="0.6" />
        <circle cx="8" cy="26" r="1.5" fill="url(#logo-gradient)" opacity="0.6" />
        <defs>
          <linearGradient id="logo-gradient" x1="0" y1="0" x2="40" y2="40">
            <stop offset="0%" stopColor="oklch(0.80 0.17 55)" />
            <stop offset="100%" stopColor="oklch(0.70 0.13 55)" />
          </linearGradient>
        </defs>
      </svg>
      {showText && (
        <span className={cn('font-bold tracking-tight text-cl-text', text)}>
          Carbon
          <span className="text-cl-accent">Lens</span>
        </span>
      )}
    </div>
  );
}

export { Logo };
