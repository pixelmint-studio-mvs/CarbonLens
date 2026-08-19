// ─── Mock Identity Data ──────────────────────────────────────

import type { IdentityState } from '@/types/identity';

export const mockIdentityState: IdentityState = {
  verified: true,
  verifiedAt: '2026-08-19T09:30:00+05:30',
  isDemo: true,
  consents: [
    {
      sourceId: 'parivahan',
      sourceName: 'Parivahan — Vehicle & Mobility Data',
      status: 'granted',
      grantedAt: '2026-08-19T09:31:00+05:30',
      scope: ['vehicle_info', 'puc_status', 'fc_status', 'travel_estimate'],
    },
    {
      sourceId: 'electricity',
      sourceName: 'Electricity Board — Energy Consumption',
      status: 'granted',
      grantedAt: '2026-08-19T09:31:15+05:30',
      scope: ['consumption_history', 'billing_info', 'tariff_category'],
    },
    {
      sourceId: 'gas',
      sourceName: 'Gas Provider — Gas Consumption',
      status: 'granted',
      grantedAt: '2026-08-19T09:31:30+05:30',
      scope: ['consumption_history', 'billing_info'],
    },
  ],
};
