// ─── Slider — Range Input ────────────────────────────────────

import { cn } from '@/lib/utils';

interface SliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  label?: string;
  unit?: string;
  onChange: (value: number) => void;
  className?: string;
}

function Slider({
  value,
  min,
  max,
  step = 1,
  label,
  unit,
  onChange,
  className,
}: SliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label && (
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-cl-text-secondary">{label}</span>
          <span className="text-sm font-semibold text-cl-text">
            {value}{unit ? ` ${unit}` : ''}
          </span>
        </div>
      )}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="cl-slider"
        style={{ '--slider-progress': `${percentage}%` } as React.CSSProperties}
      />
    </div>
  );
}

export { Slider, type SliderProps };
