// ─── DataSource Context ──────────────────────────────────────
//
// Central state for all data source connections, consent, sync,
// normalized activities, and calculated carbon results.

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';

import type { IdentityState } from '@/types/identity';
import type { VehicleData } from '@/types/vehicle';
import type { ElectricityConnection } from '@/types/electricity';
import type { GasConnection } from '@/types/gas';
import type { DataSourceState, SyncEvent, DataSourceType } from '@/types/data-source';
import type { NormalizedActivity, CarbonCalculationResult, CarbonScoreBreakdown } from '@/types/carbon';
import type { PolicyStatus } from '@/types/policy';

import { identityService } from '@/services/api/identityService';
import { parivahanService } from '@/services/api/parivahanService';
import { electricityService } from '@/services/api/electricityService';
import { gasService } from '@/services/api/gasService';

import { normalizeAllSources } from '@/engine/normalizer';
import { calculateAllEmissions, totalCo2e, co2eByCategory } from '@/engine/calculator';
import { evaluatePolicy } from '@/engine/policy-engine';
import { calculateCarbonScore } from '@/engine/score-engine';
import { generateId } from '@/lib/utils';

/* ─── Types ─────────────────────────────────────────────────── */

interface DataSourceContextType {
  // Connection states
  sources: DataSourceState[];
  identity: IdentityState | null;
  vehicle: VehicleData | null;
  electricity: ElectricityConnection | null;
  gas: GasConnection | null;

  // Calculated data
  activities: NormalizedActivity[];
  calculations: CarbonCalculationResult[];
  totalMonthly: number;
  categoryBreakdown: Record<string, number>;
  scoreBreakdown: CarbonScoreBreakdown | null;
  policyStatus: PolicyStatus | null;

  // Timeline
  timeline: SyncEvent[];

  // State flags
  isConnecting: boolean;
  isConnected: boolean;
  isSyncing: boolean;
  hasCompletedSetup: boolean;

  // Actions
  connectAll: () => Promise<void>;
  syncAll: () => Promise<void>;
  resetDemo: () => void;
  updateSourceStatus: (type: DataSourceType, status: DataSourceState['status']) => void;
}

const defaultSources: DataSourceState[] = [
  { type: 'identity', label: 'Identity & Consent', description: 'Identity verification and consent management', status: 'disconnected', hasData: false },
  { type: 'parivahan', label: 'Parivahan', description: 'Vehicle & Mobility Data', status: 'disconnected', hasData: false },
  { type: 'electricity', label: 'Electricity Board', description: 'Energy Consumption', status: 'disconnected', hasData: false },
  { type: 'gas', label: 'Gas Provider', description: 'Gas Consumption', status: 'disconnected', hasData: false },
];

const DataSourceContext = createContext<DataSourceContextType | null>(null);

/* ─── Provider ──────────────────────────────────────────────── */

export function DataSourceProvider({ children }: { children: ReactNode }) {
  const [sources, setSources] = useState<DataSourceState[]>(defaultSources.map((s) => ({ ...s })));
  const [identity, setIdentity] = useState<IdentityState | null>(null);
  const [vehicle, setVehicle] = useState<VehicleData | null>(null);
  const [electricity, setElectricity] = useState<ElectricityConnection | null>(null);
  const [gas, setGas] = useState<GasConnection | null>(null);
  const [activities, setActivities] = useState<NormalizedActivity[]>([]);
  const [calculations, setCalculations] = useState<CarbonCalculationResult[]>([]);
  const [totalMonthly, setTotalMonthly] = useState(0);
  const [categoryBreakdown, setCategoryBreakdown] = useState<Record<string, number>>({});
  const [scoreBreakdown, setScoreBreakdown] = useState<CarbonScoreBreakdown | null>(null);
  const [policyStatus, setPolicyStatus] = useState<PolicyStatus | null>(null);
  const [timeline, setTimeline] = useState<SyncEvent[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [hasCompletedSetup, setHasCompletedSetup] = useState(false);

  const isConnected = sources.every((s) => s.status === 'connected' || s.status === 'synced');

  const addTimelineEvent = useCallback((source: DataSourceType, message: string, type: SyncEvent['type'] = 'info') => {
    setTimeline((prev) => [
      { id: generateId(), timestamp: new Date().toISOString(), source, message, type },
      ...prev,
    ]);
  }, []);

  const updateSource = useCallback((type: DataSourceType, updates: Partial<DataSourceState>) => {
    setSources((prev) =>
      prev.map((s) => (s.type === type ? { ...s, ...updates } : s))
    );
  }, []);

  const updateSourceStatus = useCallback((type: DataSourceType, status: DataSourceState['status']) => {
    updateSource(type, { status });
  }, [updateSource]);

  const recalculate = useCallback((
    vehicleData: VehicleData | null,
    electricityData: ElectricityConnection | null,
    gasData: GasConnection | null
  ) => {
    const normalized = normalizeAllSources(vehicleData, electricityData, gasData);
    setActivities(normalized);

    const calcs = calculateAllEmissions(normalized);
    setCalculations(calcs);

    const total = totalCo2e(calcs);
    setTotalMonthly(total);

    const byCat = co2eByCategory(calcs);
    setCategoryBreakdown(byCat);

    // Calculate score
    const transportCo2e = byCat['transport'] || 0;
    const energyCo2e = (byCat['energy'] || 0);
    const wasteCo2e = byCat['waste'] || 0;
    const score = calculateCarbonScore(transportCo2e, energyCo2e, wasteCo2e);
    setScoreBreakdown(score);

    // Evaluate policy
    const policy = evaluatePolicy(total);
    setPolicyStatus(policy);

    addTimelineEvent('identity', 'Carbon footprint recalculated', 'success');
    addTimelineEvent('identity', 'New recommendations generated', 'info');
  }, [addTimelineEvent]);

  const connectAll = useCallback(async () => {
    setIsConnecting(true);

    try {
      // 1. Identity
      updateSource('identity', { status: 'connecting' });
      addTimelineEvent('identity', 'Verifying identity...', 'sync');
      const idResult = await identityService.sync('usr_001');
      if (idResult.data) setIdentity(idResult.data);
      updateSource('identity', { status: 'connected', hasData: true, lastSyncedAt: new Date().toISOString() });
      addTimelineEvent('identity', 'Identity verified — consent granted', 'success');

      // 2. Parivahan
      updateSource('parivahan', { status: 'connecting' });
      addTimelineEvent('parivahan', 'Authenticating with Parivahan...', 'sync');
      await parivahanService.connect('usr_001');
      addTimelineEvent('parivahan', 'Retrieving vehicle information...', 'sync');
      const vResult = await parivahanService.sync('usr_001');
      const vehicleData = vResult.data;
      if (vehicleData) {
        setVehicle(vehicleData);
        addTimelineEvent('parivahan', `PUC verified — ${vehicleData.puc.status}`, 'success');
        addTimelineEvent('parivahan', `FC verified — ${vehicleData.fc.status}`, 'success');
      }
      updateSource('parivahan', { status: 'synced', hasData: true, lastSyncedAt: new Date().toISOString() });
      addTimelineEvent('parivahan', 'Vehicle data synchronized', 'success');

      // 3. Electricity
      updateSource('electricity', { status: 'connecting' });
      addTimelineEvent('electricity', 'Connecting to Electricity Board...', 'sync');
      await electricityService.connect('usr_001');
      addTimelineEvent('electricity', 'Retrieving consumption data...', 'sync');
      const eResult = await electricityService.sync('usr_001');
      const electricityData = eResult.data;
      if (electricityData) {
        setElectricity(electricityData);
        addTimelineEvent('electricity', `${electricityData.currentMonth.unitsConsumed} kWh received`, 'success');
      }
      updateSource('electricity', { status: 'synced', hasData: true, lastSyncedAt: new Date().toISOString() });
      addTimelineEvent('electricity', 'Electricity data synchronized', 'success');

      // 4. Gas
      updateSource('gas', { status: 'connecting' });
      addTimelineEvent('gas', 'Connecting to Gas Provider...', 'sync');
      await gasService.connect('usr_001');
      addTimelineEvent('gas', 'Retrieving consumption data...', 'sync');
      const gResult = await gasService.sync('usr_001');
      const gasData = gResult.data;
      if (gasData) {
        setGas(gasData);
        addTimelineEvent('gas', `${gasData.currentMonth.consumption} kg received`, 'success');
      }
      updateSource('gas', { status: 'synced', hasData: true, lastSyncedAt: new Date().toISOString() });
      addTimelineEvent('gas', 'Gas data synchronized', 'success');

      // 5. Calculate
      recalculate(vehicleData, electricityData, gasData);
      setHasCompletedSetup(true);

    } catch (err) {
      console.error('Connection error:', err);
      addTimelineEvent('identity', 'Connection error occurred', 'error');
    } finally {
      setIsConnecting(false);
    }
  }, [updateSource, addTimelineEvent, recalculate]);

  const syncAll = useCallback(async () => {
    setIsSyncing(true);

    try {
      for (const source of sources) {
        updateSource(source.type, { status: 'syncing' });
      }

      addTimelineEvent('identity', 'Synchronizing all data sources...', 'sync');

      // Sync in parallel
      const [vResult, eResult, gResult] = await Promise.all([
        parivahanService.sync('usr_001'),
        electricityService.sync('usr_001'),
        gasService.sync('usr_001'),
      ]);

      const vehicleData = vResult.data;
      const electricityData = eResult.data;
      const gasData = gResult.data;

      if (vehicleData) setVehicle(vehicleData);
      if (electricityData) setElectricity(electricityData);
      if (gasData) setGas(gasData);

      const now = new Date().toISOString();
      updateSource('identity', { status: 'connected', lastSyncedAt: now });
      updateSource('parivahan', { status: 'synced', lastSyncedAt: now });
      updateSource('electricity', { status: 'synced', lastSyncedAt: now });
      updateSource('gas', { status: 'synced', lastSyncedAt: now });

      addTimelineEvent('parivahan', 'Vehicle activity updated', 'success');
      addTimelineEvent('electricity', 'Electricity data synchronized', 'success');
      addTimelineEvent('gas', 'Gas data synchronized', 'success');

      recalculate(vehicleData, electricityData, gasData);

    } catch (err) {
      console.error('Sync error:', err);
      addTimelineEvent('identity', 'Sync error occurred', 'error');
    } finally {
      setIsSyncing(false);
    }
  }, [sources, updateSource, addTimelineEvent, recalculate]);

  const resetDemo = useCallback(() => {
    setSources(defaultSources.map((s) => ({ ...s })));
    setIdentity(null);
    setVehicle(null);
    setElectricity(null);
    setGas(null);
    setActivities([]);
    setCalculations([]);
    setTotalMonthly(0);
    setCategoryBreakdown({});
    setScoreBreakdown(null);
    setPolicyStatus(null);
    setTimeline([]);
    setHasCompletedSetup(false);
    setIsConnecting(false);
    setIsSyncing(false);
  }, []);

  return (
    <DataSourceContext.Provider
      value={{
        sources,
        identity,
        vehicle,
        electricity,
        gas,
        activities,
        calculations,
        totalMonthly,
        categoryBreakdown,
        scoreBreakdown,
        policyStatus,
        timeline,
        isConnecting,
        isConnected,
        isSyncing,
        hasCompletedSetup,
        connectAll,
        syncAll,
        resetDemo,
        updateSourceStatus,
      }}
    >
      {children}
    </DataSourceContext.Provider>
  );
}

/* ─── Hook ──────────────────────────────────────────────────── */

export function useDataSources() {
  const context = useContext(DataSourceContext);
  if (!context) {
    throw new Error('useDataSources must be used within a DataSourceProvider');
  }
  return context;
}
