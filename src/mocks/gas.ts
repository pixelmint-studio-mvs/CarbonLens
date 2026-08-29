// ─── Mock Gas Data ───────────────────────────────────────────

import type { GasConnection, GasRecord } from '@/types/gas';

const gasHistory: GasRecord[] = [
  { month: 'Jan', year: 2026, consumption: 22.1, unit: 'kg' },
  { month: 'Feb', year: 2026, consumption: 20.4, unit: 'kg' },
  { month: 'Mar', year: 2026, consumption: 21.8, unit: 'kg' },
  { month: 'Apr', year: 2026, consumption: 19.6, unit: 'kg' },
  { month: 'May', year: 2026, consumption: 20.9, unit: 'kg' },
  { month: 'Jun', year: 2026, consumption: 21.2, unit: 'kg' },
  { month: 'Jul', year: 2026, consumption: 19.8, unit: 'kg' },
  { month: 'Aug', year: 2026, consumption: 18.4, unit: 'kg' },
];

export const mockGasConnection: GasConnection = {
  accountId: 'gas_demo_001',
  provider: 'Indane Gas — Simulated',
  gasType: 'lpg',
  currentMonth: gasHistory[gasHistory.length - 1],
  previousMonth: gasHistory[gasHistory.length - 2],
  history: gasHistory,
  source: 'Gas Provider — Simulated API',
  syncedAt: new Date().toISOString(),
};
