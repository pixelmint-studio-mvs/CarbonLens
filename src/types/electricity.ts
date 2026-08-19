// ─── Electricity Types ───────────────────────────────────────

export type TariffCategory = 'domestic' | 'commercial' | 'industrial' | 'agricultural';

export interface ElectricityRecord {
  month: string;          // "Jan", "Feb", etc.
  year: number;
  unitsConsumed: number;  // kWh
  billingAmount: number;  // ₹
  tariffCategory: TariffCategory;
}

export interface ElectricityConnection {
  connectionId: string;
  provider: string;
  tariffCategory: TariffCategory;
  currentMonth: ElectricityRecord;
  previousMonth: ElectricityRecord;
  history: ElectricityRecord[];
  source: string;
  syncedAt: string;
}
