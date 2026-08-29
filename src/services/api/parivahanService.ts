// ─── Parivahan Service — Mock Implementation ────────────────

import type { VehicleData } from '@/types/vehicle';
import type { DataProvider, ApiResponse } from './types';
import type { ConnectionStatus } from '@/types/data-source';
import { simulateDelay, successResponse } from './types';
import { mockVehicleData } from '@/mocks/parivahan';

class MockParivahanService implements DataProvider<VehicleData> {
  async connect(userId: string): Promise<ApiResponse<ConnectionStatus>> {
    void userId;
    await simulateDelay(800, 1500);
    return successResponse<ConnectionStatus>('connected');
  }

  async sync(userId: string): Promise<ApiResponse<VehicleData>> {
    void userId;
    await simulateDelay(1000, 2000);
    return successResponse({ ...mockVehicleData });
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

export const parivahanService = new MockParivahanService();
