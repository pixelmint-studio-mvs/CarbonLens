// ─── Gas Consumption Types ───────────────────────────────────

export type GasType = 'lpg' | 'png';

export interface GasRecord {
  month: string;            // "Jan", "Feb", etc.
  year: number;
  consumption: number;      // kg
  unit: string;             // "kg"
}

export interface GasConnection {
  accountId: string;
  provider: string;
  gasType: GasType;
  currentMonth: GasRecord;
  previousMonth: GasRecord;
  history: GasRecord[];
  source: string;
  syncedAt: string;
}
