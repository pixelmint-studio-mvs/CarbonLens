// ─── Electricity Service — Mock Implementation ──────────────

import type { ElectricityConnection } from '@/types/electricity';
import type { DataProvider, ApiResponse } from './types';
import type { ConnectionStatus } from '@/types/data-source';
import { simulateDelay, successResponse } from './types';
import { mockElectricityConnection } from '@/mocks/electricity';

class MockElectricityService implements DataProvider<ElectricityConnection> {
  async connect(userId: string): Promise<ApiResponse<ConnectionStatus>> {
    void userId;
    await simulateDelay(600, 1200);
    return successResponse<ConnectionStatus>('connected');
  }

  async sync(userId: string): Promise<ApiResponse<ElectricityConnection>> {
    void userId;
    await simulateDelay(800, 1500);
    return successResponse({
      ...mockElectricityConnection,
      syncedAt: new Date().toISOString(),
    });
  }

  async disconnect(userId: string): Promise<ApiResponse<void>> {
    void userId;
    await simulateDelay(200, 400);
    return successResponse<void>(undefined as unknown as void);
  }

  async getStatus(userId: string): Promise<ApiResponse<ConnectionStatus>> {
    void userId;
    await simulateDelay(100, 200);
    return successResponse<ConnectionStatus>('synced');
  }
}

export const electricityService = new MockElectricityService();
