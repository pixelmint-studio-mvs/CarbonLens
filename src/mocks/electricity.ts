// ─── Mock Electricity Data ───────────────────────────────────

import type { ElectricityConnection, ElectricityRecord } from '@/types/electricity';

const electricityHistory: ElectricityRecord[] = [
  { month: 'Jan', year: 2026, unitsConsumed: 421, billingAmount: 2526, tariffCategory: 'domestic' },
  { month: 'Feb', year: 2026, unitsConsumed: 398, billingAmount: 2388, tariffCategory: 'domestic' },
  { month: 'Mar', year: 2026, unitsConsumed: 445, billingAmount: 2670, tariffCategory: 'domestic' },
  { month: 'Apr', year: 2026, unitsConsumed: 472, billingAmount: 2832, tariffCategory: 'domestic' },
  { month: 'May', year: 2026, unitsConsumed: 518, billingAmount: 3108, tariffCategory: 'domestic' },
  { month: 'Jun', year: 2026, unitsConsumed: 486, billingAmount: 2916, tariffCategory: 'domestic' },
  { month: 'Jul', year: 2026, unitsConsumed: 461, billingAmount: 2766, tariffCategory: 'domestic' },
  { month: 'Aug', year: 2026, unitsConsumed: 486, billingAmount: 2916, tariffCategory: 'domestic' },
];

export const mockElectricityConnection: ElectricityConnection = {
  connectionId: 'eb_demo_001',
  provider: 'Tamil Nadu Electricity Board — Simulated',
  tariffCategory: 'domestic',
  currentMonth: electricityHistory[electricityHistory.length - 1],
  previousMonth: electricityHistory[electricityHistory.length - 2],
  history: electricityHistory,
  source: 'Electricity Board — Simulated API',
  syncedAt: new Date().toISOString(),
};
