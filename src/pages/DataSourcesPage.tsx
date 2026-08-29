import { useState } from 'react';
import { Database, Zap, Car, Train, Fuel, Flame, CheckCircle2, AlertCircle, Shield, ArrowRight, RefreshCw } from 'lucide-react';
import { useConsent } from '../contexts/ConsentContext';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';
import { dataConnectorService } from '../infrastructure/connectors/DataConnectorService';
import { useRawData } from '../contexts/RawDataContext';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';

interface DataSourceDefinition {
  id: string;
  name: string;
  icon: any;
  description: string;
  categories: string[];
  purpose: string;
}

const AVAILABLE_SOURCES: DataSourceDefinition[] = [
  {
    id: 'mock_electricity_board',
    name: 'State Electricity Board',
    icon: Zap,
    description: 'Connect your utility account to track household energy consumption.',
    categories: ['Monthly consumption', 'Billing period'],
    purpose: 'To provide usage records for electricity impact.'
  },
  {
    id: 'mock_parivahan_vehicle',
    name: 'Vehicle Registry (Parivahan)',
    icon: Car,
    description: 'Connect to verify vehicle ownership, PUC status, and fitness certificates.',
    categories: ['Vehicle class & fuel type', 'PUC validity', 'Fitness status'],
    purpose: 'To verify vehicle metadata and regulatory compliance.'
  },
  {
    id: 'mock_metro_transit',
    name: 'Metro Transit Card',
    icon: Train,
    description: 'Connect your public transport smart card to log sustainable journeys.',
    categories: ['Journey frequency', 'Distance traveled'],
    purpose: 'To verify public transit usage over time.'
  },
  {
    id: 'mock_lpg_provider',
    name: 'LPG Provider',
    icon: Flame,
    description: 'Connect your cooking gas distributor to track household fuel consumption.',
    categories: ['Cylinder type', 'Delivery records'],
    purpose: 'To provide usage records for household LPG impact.'
  },
  {
    id: 'mock_fuel_station',
    name: 'Fuel Station Network',
    icon: Fuel,
    description: 'Connect your fuel loyalty card to track direct fuel purchases.',
    categories: ['Fuel type', 'Purchase volume'],
    purpose: 'To track direct transportation fuel consumption.'
  }
];

export function DataSourcesPage() {
  const { user } = useAuth();
  const { consents, requestConsent, disconnectSource } = useConsent();
  const { rawData } = useRawData();
  const [connectingSource, setConnectingSource] = useState<string | null>(null);
  const [fetchingSource, setFetchingSource] = useState<string | null>(null);

  const getSourceConsent = (sourceId: string) => {
    return consents.find(c => c.dataSourceId === sourceId && c.status === 'ACTIVE');
  };

  const handleConnect = async (source: DataSourceDefinition) => {
    await requestConsent({
      dataSourceId: source.id,
      dataCategories: source.categories,
      purpose: source.purpose,
    });
    setConnectingSource(null);
  };

  const handleDisconnect = async (sourceId: string) => {
    await disconnectSource(sourceId);
  };

  const handleFetchDebugData = async (sourceId: string) => {
    if (!user) return;
    const activeConsent = getSourceConsent(sourceId);
    if (!activeConsent) return;
    
    setFetchingSource(sourceId);
    try {
      const rawData = await dataConnectorService.fetchAuthorizedData(user.id, sourceId);
      console.log(`[DEBUG] Fetched raw data from ${sourceId}:`, rawData);
      alert(`Successfully fetched ${rawData.length} raw records. Check console for details.`);
    } catch (err) {
      console.error(err);
      alert('Failed to fetch raw data');
    } finally {
      setFetchingSource(null);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title="Data Permissions & Sources"
        description="CarbonLens is a consent-driven platform. You have full control over what environmental data is connected and how it is used."
        actions={
          <a
            href="/app/connect"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[2px] bg-cl-accent text-white text-xs font-semibold hover:bg-cl-accent-hover transition-colors shadow-xs cursor-pointer"
          >
            Centralized Data Discovery <ArrowRight className="size-3.5" />
          </a>
        }
      />

      <div className="flex flex-col gap-4">
        {AVAILABLE_SOURCES.map(source => {
          const activeConsent = getSourceConsent(source.id);
          const isConnecting = connectingSource === source.id;

          return (
            <div 
              key={source.id} 
              className={cn(
                "flex flex-col p-6 rounded-[2px] border transition-all duration-200",
                activeConsent 
                  ? "bg-cl-surface border-cl-border shadow-xs" 
                  : "bg-cl-bg-alt border-cl-border"
              )}
            >
              {/* Header Row */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={cn(
                    "p-3 rounded-[2px] border",
                    activeConsent 
                      ? "bg-cl-success-soft border-cl-success/20 text-cl-success" 
                      : "bg-cl-surface border-cl-border text-cl-text-secondary"
                  )}>
                    <source.icon className="size-5" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h2 className="text-base font-bold text-cl-text">{source.name}</h2>
                    <p className="text-xs text-cl-text-secondary">{source.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cl-text-muted">Status:</span>
                      {activeConsent ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-cl-success">
                          <CheckCircle2 className="size-3" /> Connected
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-cl-text-muted">
                          <AlertCircle className="size-3" /> Not Connected
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2.5 pt-2 md:pt-0 border-t md:border-t-0 border-cl-border/50">
                  {activeConsent ? (
                    <>
                      <button 
                        onClick={() => handleFetchDebugData(source.id)}
                        disabled={fetchingSource === source.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-cl-border bg-cl-surface text-cl-text text-xs font-semibold hover:bg-cl-bg-alt transition-colors disabled:opacity-50 cursor-pointer"
                        title="Fetch raw data (logs to console)"
                      >
                        <RefreshCw className={cn("size-3.5", fetchingSource === source.id && "animate-spin")} />
                        Fetch Data
                      </button>
                      <button 
                        onClick={() => handleDisconnect(source.id)}
                        className="px-3.5 py-1.5 rounded-[2px] border border-cl-border bg-cl-surface text-cl-text-secondary text-xs font-semibold hover:bg-cl-danger-soft hover:text-cl-danger hover:border-cl-danger/30 transition-colors cursor-pointer"
                      >
                        Disconnect
                      </button>
                    </>
                  ) : !isConnecting ? (
                    <button 
                      onClick={() => setConnectingSource(source.id)}
                      className="px-4 py-2 rounded-[2px] bg-cl-text text-cl-surface text-xs font-semibold hover:bg-black transition-colors cursor-pointer"
                    >
                      Review & Connect
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Expansion for Review & Connect */}
              {isConnecting && !activeConsent && (
                <div className="mt-6 pt-6 border-t border-cl-border">
                  <div className="bg-cl-surface rounded-[2px] p-5 border border-cl-border shadow-xs">
                    <div className="flex items-center gap-2 text-cl-accent mb-3">
                      <Shield className="size-4" />
                      <h3 className="font-bold text-sm">Consent Request</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-cl-text-muted">Data Requested</span>
                        <ul className="flex flex-col gap-1.5 mt-1">
                          {source.categories.map(cat => (
                            <li key={cat} className="text-xs text-cl-text font-medium flex items-center gap-2">
                              <div className="size-1.5 bg-cl-accent rounded-[1px]" />
                              {cat}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-cl-text-muted">Purpose</span>
                        <p className="text-xs text-cl-text-secondary leading-relaxed">
                          {source.purpose}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-cl-border flex flex-col sm:flex-row items-center justify-between gap-3">
                      <p className="text-xs text-cl-text-muted max-w-md">
                        By connecting, you explicitly authorize CarbonLens to fetch this data. You can revoke this permission at any time.
                      </p>
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button 
                          onClick={() => setConnectingSource(null)}
                          className="flex-1 sm:flex-none px-4 py-2 rounded-[2px] text-cl-text-secondary text-xs font-semibold hover:bg-cl-bg-alt transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={() => handleConnect(source)}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-[2px] bg-cl-accent text-white text-xs font-semibold hover:bg-cl-accent-hover transition-colors shadow-xs cursor-pointer"
                        >
                          Confirm & Connect <ArrowRight className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Connected Details */}
              {activeConsent && (
                <div className="mt-4 pt-4 border-t border-cl-border/50 flex flex-wrap items-center gap-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-cl-text-muted">Authorized on</span>
                    <span className="text-xs font-medium text-cl-text-secondary">
                      {new Date(activeConsent.consentTimestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-cl-text-muted">Consent ID</span>
                    <span className="text-xs font-medium text-cl-text-secondary font-mono">
                      {activeConsent.id.split('-')[1]}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-cl-text-muted">Data Fetched</span>
                    <span className="text-xs font-medium text-cl-text-secondary font-mono">
                      {rawData.filter(r => r.sourceId === source.id).length} records available
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </PageContainer>
  );
}
