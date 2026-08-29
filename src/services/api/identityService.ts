// ─── Identity Service — Mock Implementation ─────────────────

import type { IdentityState } from '@/types/identity';
import type { DataProvider, ApiResponse } from './types';
import type { ConnectionStatus } from '@/types/data-source';
import { simulateDelay, successResponse } from './types';
import { mockIdentityState } from '@/mocks/identity';

class MockIdentityService implements DataProvider<IdentityState> {
  async connect(userId: string): Promise<ApiResponse<ConnectionStatus>> {
    void userId;
    await simulateDelay(500, 1000);
    return successResponse<ConnectionStatus>('connected');
  }

  async sync(userId: string): Promise<ApiResponse<IdentityState>> {
    void userId;
    await simulateDelay(400, 800);
    return successResponse({ ...mockIdentityState, verifiedAt: new Date().toISOString() });
  }

  async disconnect(userId: string): Promise<ApiResponse<void>> {
    void userId;
    await simulateDelay(200, 400);
    return successResponse<void>(undefined as unknown as void);
  }

  async getStatus(userId: string): Promise<ApiResponse<ConnectionStatus>> {
    void userId;
    await simulateDelay(100, 200);
    return successResponse<ConnectionStatus>('connected');
  }
}

export const identityService = new MockIdentityService();
