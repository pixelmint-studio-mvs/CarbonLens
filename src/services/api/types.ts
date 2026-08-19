// ─── Mock API Service Types ──────────────────────────────────

import type { ConnectionStatus } from '@/types/data-source';

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data: T | null;
  error?: string;
  timestamp: string;
}

export interface DataProvider<T> {
  connect(userId: string): Promise<ApiResponse<ConnectionStatus>>;
  sync(userId: string): Promise<ApiResponse<T>>;
  disconnect(userId: string): Promise<ApiResponse<void>>;
  getStatus(userId: string): Promise<ApiResponse<ConnectionStatus>>;
}

/** Simulate realistic network delay */
export function simulateDelay(minMs: number = 400, maxMs: number = 1200): Promise<void> {
  const ms = minMs + Math.random() * (maxMs - minMs);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Create a successful API response */
export function successResponse<T>(data: T): ApiResponse<T> {
  return {
    status: 'success',
    data,
    timestamp: new Date().toISOString(),
  };
}

/** Create an error API response */
export function errorResponse<T>(error: string): ApiResponse<T> {
  return {
    status: 'error',
    data: null,
    error,
    timestamp: new Date().toISOString(),
  };
}
