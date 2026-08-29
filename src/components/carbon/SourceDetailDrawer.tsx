// ─── Source Detail Drawer ────────────────────────────────────

import { Drawer } from '@/components/ui/Drawer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { RefreshCw, Settings } from 'lucide-react';
import type { VehicleData } from '@/types/vehicle';
import type { ElectricityConnection } from '@/types/electricity';
import type { GasConnection } from '@/types/gas';
import type { DataSourceState } from '@/types/data-source';

interface SourceDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  source: DataSourceState | null;
  vehicle?: VehicleData | null;
  electricity?: ElectricityConnection | null;
  gas?: GasConnection | null;
  onRefresh?: () => void;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-cl-border-subtle last:border-0">
      <span className="text-xs text-cl-text-muted">{label}</span>
      <span className="text-sm font-medium text-cl-text">{value}</span>
    </div>
  );
}

function SourceDetailDrawer({
  open,
  onClose,
  source,
  vehicle,
  electricity,
  gas,
  onRefresh,
}: SourceDetailDrawerProps) {
  if (!source) return null;

  return (
    <Drawer open={open} onClose={onClose} title={source.label}>
      <div className="flex flex-col gap-6">
        {/* Connection info */}
        <div>
          <DetailRow label="Connection" value="Simulated API" />
          <DetailRow label="Status" value={source.status} />
          {source.lastSyncedAt && (
            <DetailRow
              label="Last sync"
              value={new Date(source.lastSyncedAt).toLocaleString()}
            />
          )}
        </div>

        {/* Vehicle details */}
        {source.type === 'parivahan' && vehicle && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cl-text-secondary mb-3">
              Vehicle Information
            </h3>
            <DetailRow label="Registration" value={vehicle.registrationNumber} />
            <DetailRow label="Type" value={vehicle.vehicleType} />
            <DetailRow label="Fuel" value={vehicle.fuelType} />
            <DetailRow label="Manufacturer" value={`${vehicle.manufacturer} ${vehicle.model}`} />
            <DetailRow label="Monthly distance" value={`${vehicle.estimatedMonthlyDistance} km`} />
            <DetailRow label="PUC" value={vehicle.puc.status} />
            <DetailRow label="PUC Expiry" value={vehicle.puc.expiry} />
            <DetailRow label="FC" value={vehicle.fc.status} />
            <DetailRow label="FC Expiry" value={vehicle.fc.expiry} />
          </div>
        )}

        {/* Electricity details */}
        {source.type === 'electricity' && electricity && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cl-text-secondary mb-3">
              Consumption Data
            </h3>
            <DetailRow label="Provider" value={electricity.provider} />
            <DetailRow label="Connection ID" value={electricity.connectionId} />
            <DetailRow label="Current month" value={`${electricity.currentMonth.unitsConsumed} kWh`} />
            <DetailRow label="Previous month" value={`${electricity.previousMonth.unitsConsumed} kWh`} />
            <DetailRow label="Tariff" value={electricity.tariffCategory} />

            <h3 className="text-xs font-semibold uppercase tracking-wider text-cl-text-secondary mt-4 mb-3">
              History
            </h3>
            {electricity.history.map((r) => (
              <DetailRow key={`${r.month}-${r.year}`} label={`${r.month} ${r.year}`} value={`${r.unitsConsumed} kWh`} />
            ))}
          </div>
        )}

        {/* Gas details */}
        {source.type === 'gas' && gas && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cl-text-secondary mb-3">
              Consumption Data
            </h3>
            <DetailRow label="Provider" value={gas.provider} />
            <DetailRow label="Gas type" value={gas.gasType.toUpperCase()} />
            <DetailRow label="Current month" value={`${gas.currentMonth.consumption} kg`} />
            <DetailRow label="Previous month" value={`${gas.previousMonth.consumption} kg`} />

            <h3 className="text-xs font-semibold uppercase tracking-wider text-cl-text-secondary mt-4 mb-3">
              History
            </h3>
            {gas.history.map((r) => (
              <DetailRow key={`${r.month}-${r.year}`} label={`${r.month} ${r.year}`} value={`${r.consumption} kg`} />
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw className="size-3.5" />}
            onClick={onRefresh}
          >
            Refresh Data
          </Button>
          <Button variant="ghost" size="sm" icon={<Settings className="size-3.5" />}>
            Manage Consent
          </Button>
        </div>

        {/* Demo indicator */}
        <div className="pt-3 border-t border-cl-border-subtle">
          <Badge variant="outline">Simulated API — Demo</Badge>
        </div>
      </div>
    </Drawer>
  );
}

export { SourceDetailDrawer };
