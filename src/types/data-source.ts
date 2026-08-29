// ─── Data Source Types ───────────────────────────────────────

export type DataSourceType = 'identity' | 'parivahan' | 'electricity' | 'gas';

export type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'syncing'
  | 'synced'
  | 'requires_consent'
  | 'error';

export interface DataSourceState {
  type: DataSourceType;
  label: string;
  description: string;
  status: ConnectionStatus;
  lastSyncedAt?: string;
  error?: string;
  /** Whether data has been fetched at least once */
  hasData: boolean;
}

export interface SyncEvent {
  id: string;
  timestamp: string;
  source: DataSourceType;
  message: string;
  type: 'info' | 'success' | 'error' | 'sync';
}

export interface ConnectionStep {
  label: string;
  status: 'pending' | 'in_progress' | 'completed' | 'error';
  detail?: string;
}
