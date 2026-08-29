// ─── Calculation Drawer — "Why this number?" ────────────────

import { Drawer } from '@/components/ui/Drawer';
import { Badge } from '@/components/ui/Badge';
import type { CarbonCalculationResult } from '@/types/carbon';

interface CalculationDrawerProps {
  open: boolean;
  onClose: () => void;
  result: CarbonCalculationResult | null;
}

function CalculationDrawer({ open, onClose, result }: CalculationDrawerProps) {
  if (!result) return null;

  const rows = [
    { label: 'Data Source', value: result.source },
    { label: 'Activity', value: result.activity.activityType.replace(/_/g, ' ') },
    { label: 'Amount', value: `${result.activity.amount} ${result.activity.unit}` },
    { label: 'Emission Factor', value: `${result.factor.factor} ${result.factor.co2eUnit}/${result.factor.unit}` },
    { label: 'Factor ID', value: result.factor.id },
    { label: 'Methodology', value: result.factor.methodology },
    { label: 'Geography', value: result.factor.geography },
    { label: 'Factor Source', value: `${result.factor.source} (${result.factor.sourceVersion})` },
    { label: 'Calculation', value: result.calculation },
  ];

  return (
    <Drawer open={open} onClose={onClose} title="Why This Number?">
      <div className="flex flex-col gap-6">
        {/* Result */}
        <div className="text-center py-5 bg-cl-bg-alt border border-cl-border rounded-[2px]">
          <p className="text-[11px] uppercase font-bold tracking-wider text-cl-text-muted mb-1">
            Estimated CO₂e
          </p>
          <p className="text-3xl font-extrabold text-cl-accent font-mono">
            {result.co2e.toFixed(1)}
          </p>
          <p className="text-xs text-cl-text-secondary mt-0.5">
            kg CO₂e
          </p>
        </div>

        {/* Provenance */}
        <div className="flex flex-col gap-3">
          {rows.map((row) => (
            <div key={row.label} className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cl-text-muted">
                {row.label}
              </span>
              <span className="text-xs font-semibold text-cl-text">{row.value}</span>
            </div>
          ))}
        </div>

        {/* Demo indicator */}
        <div className="pt-4 border-t border-cl-border">
          <Badge variant="outline" className="text-[10px]">
            Calculation Traceable — Accredited Registry Factor
          </Badge>
        </div>
      </div>
    </Drawer>
  );
}

export { CalculationDrawer };
