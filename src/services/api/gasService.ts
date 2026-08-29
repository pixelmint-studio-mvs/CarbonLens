// ─── Gas Service — Mock Implementation ──────────────────────

import type { GasConnection } from '@/types/gas';
import type { DataProvider, ApiResponse } from './types';
import type { ConnectionStatus } from '@/types/data-source';
import { simulateDelay, successResponse } from './types';
import { mockGasConnection } from '@/mocks/gas';

class MockGasService implements DataProvider<GasConnection> {
  async connect(userId: string): Promise<ApiResponse<ConnectionStatus>> {
    void userId;
    await simulateDelay(500, 1000);
    return successResponse<ConnectionStatus>('connected');
  }

  async sync(userId: string): Promise<ApiResponse<GasConnection>> {
    void userId;
    await simulateDelay(600, 1200);
    return successResponse({
      ...mockGasConnection,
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

export const gasService = new MockGasService();
