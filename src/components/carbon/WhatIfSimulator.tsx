// ─── What-If Simulator ───────────────────────────────────────

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Slider } from '@/components/ui/Slider';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { TrendingDown, Sparkles } from 'lucide-react';
import { whatIfCalculation } from '@/engine/calculator';

interface WhatIfSimulatorProps {
  currentAmounts: Record<string, number>;
  currentTotal: number;
  className?: string;
}

function WhatIfSimulator({ currentAmounts, currentTotal, className }: WhatIfSimulatorProps) {
  const [carTrips, setCarTrips] = useState(currentAmounts.car_travel || 742);
  const [electricity, setElectricity] = useState(currentAmounts.electricity || 486);
  const [gasUsage, setGasUsage] = useState(currentAmounts.gas_consumption || 18.4);

  const projected = useMemo(() => {
    return whatIfCalculation({
      car_travel: carTrips,
      electricity: electricity,
      gas_consumption: gasUsage,
    });
  }, [carTrips, electricity, gasUsage]);

  const reduction = currentTotal - projected.total;
  const reductionPct = currentTotal > 0 ? (reduction / currentTotal) * 100 : 0;
  const hasReduction = reduction > 0;

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-cl-accent" />
          <CardTitle>What If I Change My Habits?</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-6">
          {/* Sliders */}
          <div className="flex flex-col gap-4">
            <Slider
              label="Monthly car travel"
              unit="km"
              value={carTrips}
              min={0}
              max={1500}
              step={10}
              onChange={setCarTrips}
            />
            <Slider
              label="Monthly electricity"
              unit="kWh"
              value={electricity}
              min={100}
              max={800}
              step={5}
              onChange={setElectricity}
            />
            <Slider
              label="Monthly gas (LPG)"
              unit="kg"
              value={Math.round(gasUsage * 10) / 10}
              min={0}
              max={40}
              step={0.5}
              onChange={setGasUsage}
            />
          </div>

          {/* Comparison */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-cl-surface-elevated rounded-lg p-4 text-center">
              <p className="text-[10px] uppercase tracking-wider text-cl-text-muted mb-1">Current</p>
              <p className="text-xl font-bold text-cl-text">{(currentTotal / 1000).toFixed(2)}</p>
              <p className="text-xs text-cl-text-secondary">tCO₂e / month</p>
            </div>
            <div className={cn(
              'rounded-lg p-4 text-center',
              hasReduction ? 'bg-cl-success-soft' : 'bg-cl-surface-elevated'
            )}>
              <p className="text-[10px] uppercase tracking-wider text-cl-text-muted mb-1">Projected</p>
              <p className={cn('text-xl font-bold', hasReduction ? 'text-cl-success' : 'text-cl-text')}>
                {(projected.total / 1000).toFixed(2)}
              </p>
              <p className="text-xs text-cl-text-secondary">tCO₂e / month</p>
            </div>
          </div>

          {/* Reduction */}
          {hasReduction && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center justify-center gap-2 py-3 bg-cl-success-soft rounded-lg"
            >
              <TrendingDown className="size-4 text-cl-success" />
              <Badge variant="success">
                ↓ {reductionPct.toFixed(1)}% reduction
              </Badge>
              <span className="text-xs text-cl-success font-medium">
                ({reduction.toFixed(0)} kg CO₂e saved)
              </span>
            </motion.div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export { WhatIfSimulator };
