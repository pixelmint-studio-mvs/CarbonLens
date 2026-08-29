import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, Fingerprint, Database, CheckCircle2, ArrowRight,
  Server, FileText, XCircle, X, AlertTriangle, Minus, Sparkles,
  RotateCcw, Car, Zap, Flame, UserCheck, Shield
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { APP_ROUTES } from '@/config/routes';
import { cn } from '@/lib/utils';
import { useConsent } from '@/contexts/ConsentContext';
import { useRawData } from '@/contexts/RawDataContext';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';
import type { RawEnvironmentalData } from '@/domain/ports/DataConnector';
import { DEMO_PROFILES, demoProfileStore, type DemoProfileId, type DemoProfile } from '@/infrastructure/demo/DemoProfiles';
import { useAuth } from '@/contexts/AuthContext';
import { dataConnectorService } from '@/infrastructure/connectors/DataConnectorService';

/* ─── Types ────────────────────────────────────────────────── */

type Step = 'ID_VERIFICATION' | 'CONSENT_REVIEW' | 'CONNECTION_PROGRESS' | 'RESULTS_SUMMARY';

type ProviderStatus =
  | 'WAITING'
  | 'AUTHENTICATING'
  | 'CONSENT_VERIFIED'
  | 'REQUESTING_DATA'
  | 'FETCHING'
  | 'SUCCESS'
  | 'NO_DATA'
  | 'ERROR';

interface ProviderConfig {
  id: string;
  connectorId: string;
  name: string;
  desc: string;
  statusMessages: Record<string, string>;
}

/* ─── Provider config ──────────────────────────────────────── */

const MOCK_PROVIDERS: ProviderConfig[] = [
  {
    id: 'electricity', connectorId: 'mock_electricity_board',
    name: 'Electricity Consumption',
    desc: 'Used to understand household energy usage and estimate environmental impact.',
    statusMessages: {
      AUTHENTICATING: 'Authenticating with electricity provider...',
      CONSENT_VERIFIED: 'Consent verified',
      REQUESTING_DATA: 'Requesting consumption records...',
      FETCHING: 'Fetching billing data...',
    }
  },
  {
    id: 'vehicle', connectorId: 'mock_parivahan_vehicle',
    name: 'Vehicle Information',
    desc: 'Used to identify relevant transportation and compliance information.',
    statusMessages: {
      AUTHENTICATING: 'Authenticating with vehicle registry...',
      CONSENT_VERIFIED: 'Consent verified',
      REQUESTING_DATA: 'Matching authorized records...',
      FETCHING: 'Fetching vehicle data...',
    }
  },
  {
    id: 'puc', connectorId: 'mock_parivahan_vehicle',
    name: 'PUC Status',
    desc: 'Used to display environmental compliance status.',
    statusMessages: {
      AUTHENTICATING: 'Authenticating...',
      CONSENT_VERIFIED: 'Consent verified',
      REQUESTING_DATA: 'Fetching compliance records...',
      FETCHING: 'Retrieving PUC data...',
    }
  },
  {
    id: 'fitness', connectorId: 'mock_parivahan_vehicle',
    name: 'Fitness Certificate',
    desc: 'Used to identify applicable vehicle compliance information.',
    statusMessages: {
      AUTHENTICATING: 'Authenticating...',
      CONSENT_VERIFIED: 'Consent verified',
      REQUESTING_DATA: 'Searching applicable records...',
      FETCHING: 'Retrieving fitness certificate data...',
    }
  },
  {
    id: 'lpg', connectorId: 'mock_lpg_provider',
    name: 'LPG Consumption',
    desc: 'Used to track domestic cooking gas usage.',
    statusMessages: {
      AUTHENTICATING: 'Authenticating with LPG provider...',
      CONSENT_VERIFIED: 'Consent verified',
      REQUESTING_DATA: 'Requesting delivery history...',
      FETCHING: 'Fetching LPG records...',
    }
  },
  {
    id: 'fuel', connectorId: 'mock_fuel_station',
    name: 'Fuel Consumption',
    desc: 'Used to track direct fossil fuel purchases.',
    statusMessages: {
      AUTHENTICATING: 'Authenticating with fuel network...',
      CONSENT_VERIFIED: 'Consent verified',
      REQUESTING_DATA: 'Requesting transaction records...',
      FETCHING: 'Fetching fuel data...',
    }
  },
  {
    id: 'transit', connectorId: 'mock_metro_transit',
    name: 'Public Transport Activity',
    desc: 'Used to track sustainable commuting patterns.',
    statusMessages: {
      AUTHENTICATING: 'Authenticating with transit authority...',
      CONSENT_VERIFIED: 'Consent verified',
      REQUESTING_DATA: 'Requesting journey records...',
      FETCHING: 'Fetching transit data...',
    }
  },
];

/* ─── Helpers ──────────────────────────────────────────────── */

const STATUS_LABELS: Record<ProviderStatus, string> = {
  WAITING: 'Waiting',
  AUTHENTICATING: 'Authenticating',
  CONSENT_VERIFIED: 'Consent Verified',
  REQUESTING_DATA: 'Requesting Data',
  FETCHING: 'Fetching Data',
  SUCCESS: 'Data Fetched',
  NO_DATA: 'No Records Found',
  ERROR: 'Error',
};

function getStatusColor(s: ProviderStatus) {
  if (s === 'SUCCESS') return 'text-cl-success';
  if (s === 'ERROR') return 'text-red-500';
  if (s === 'NO_DATA') return 'text-cl-text-secondary';
  if (s === 'WAITING') return 'text-cl-text-muted';
  return 'text-cl-accent'; // in-progress states
}

function StatusIcon({ status }: { status: ProviderStatus }) {
  if (status === 'WAITING') return <div className="size-2.5 rounded-full bg-cl-border" />;
  if (status === 'SUCCESS') return <CheckCircle2 className="size-5 text-cl-success" />;
  if (status === 'NO_DATA') return <Minus className="size-5 text-cl-text-muted" />;
  if (status === 'ERROR') return <XCircle className="size-5 text-red-500" />;
  // In-progress
  return <div className="size-2.5 rounded-full bg-cl-accent animate-pulse" />;
}

/** Build a human-readable summary for the results screen. */
function buildProviderSummary(provider: ProviderConfig, records: RawEnvironmentalData[]): string {
  if (records.length === 0) {
    if (provider.id === 'puc') return 'No applicable PUC records (e.g. electric vehicle or no vehicle registered).';
    if (provider.id === 'fitness') return 'No applicable Fitness Certificate records found.';
    if (provider.id === 'vehicle') return 'No registered vehicles found.';
    if (provider.id === 'fuel') return 'No direct fuel purchase transactions found.';
    return 'No applicable records found.';
  }

  switch (provider.id) {
    case 'electricity': {
      const sorted = [...records].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      const latest = sorted[0];
      const kwh = latest?.rawData && 'consumptionKwh' in latest.rawData ? latest.rawData.consumptionKwh : '—';
      const dt = latest ? new Date(latest.timestamp).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '';
      return `${records.length} billing records retrieved · Latest (${dt}): ${kwh} kWh`;
    }
    case 'vehicle': {
      const labels = records.map(r => {
        const d = r.rawData as any;
        const fuel = d.fuelType === 'ELECTRIC' ? 'Electric' : d.fuelType?.charAt(0) + d.fuelType?.slice(1).toLowerCase();
        const cat = d.vehicleCategory === 'CAR' ? 'Car' : d.vehicleCategory === '2W' ? 'Two-Wheeler' : d.vehicleCategory;
        return `${fuel} ${cat}`;
      });
      return `${records.length} vehicle${records.length > 1 ? 's' : ''} found · ${labels.join(', ')}`;
    }
    case 'puc': {
      const withPuc = records.filter(r => (r.rawData as any).pucValidUntil);
      if (withPuc.length === 0) return 'No applicable PUC records.';
      const now = new Date();
      const valid = withPuc.filter(r => new Date((r.rawData as any).pucValidUntil) > now);
      const expiring = withPuc.filter(r => {
        const d = new Date((r.rawData as any).pucValidUntil);
        const days = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        return days > 0 && days <= 60;
      });
      if (expiring.length > 0) {
        return `${withPuc.length} record${withPuc.length > 1 ? 's' : ''} · ${valid.length} Valid (${expiring.length} Expiring Soon)`;
      }
      return `${withPuc.length} record${withPuc.length > 1 ? 's' : ''} · ${valid.length} Valid`;
    }
    case 'fitness': {
      const withFc = records.filter(r => (r.rawData as any).fitnessValidUntil);
      if (withFc.length === 0) return 'No applicable Fitness Certificate records found.';
      const valid = withFc.filter(r => new Date((r.rawData as any).fitnessValidUntil) > new Date()).length;
      return `${withFc.length} applicable record${withFc.length > 1 ? 's' : ''} · Status: ${valid > 0 ? 'Valid' : 'Expired'}`;
    }
    case 'lpg': {
      const latest = [...records].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
      const dt = latest ? new Date(latest.timestamp).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : '';
      return `${records.length} historical delivery records · Latest: ${dt} · Domestic LPG`;
    }
    case 'fuel': {
      const totalLiters = records.reduce((sum, r) => sum + ((r.rawData as any).quantityLiters || 0), 0);
      return `${records.length} transactions retrieved · ~${Math.round(totalLiters)} L total recorded`;
    }
    case 'transit': {
      const totalJourneys = records.reduce((sum, r) => sum + ((r.rawData as any).journeys || 0), 0);
      const modes = [...new Set(records.map(r => (r.rawData as any).transitSystem))];
      return `${totalJourneys} trips found · Available modes: ${modes.join(', ')}`;
    }
    default:
      return `${records.length} records retrieved`;
  }
}

/** Get records from rawData that belong to a specific provider. */
function getRecordsForProvider(provider: ProviderConfig, rawData: RawEnvironmentalData[]): RawEnvironmentalData[] {
  const allForConnector = rawData.filter(r => r.sourceId === provider.connectorId);

  if (provider.id === 'puc') {
    return allForConnector.filter(r => r.category === 'VEHICLE' && (r.rawData as any).pucValidUntil);
  }
  if (provider.id === 'fitness') {
    return allForConnector.filter(r => r.category === 'VEHICLE' && (r.rawData as any).fitnessValidUntil);
  }
  if (provider.id === 'vehicle') {
    return allForConnector.filter(r => r.category === 'VEHICLE');
  }

  return allForConnector;
}

/* ─── Component ────────────────────────────────────────────── */

export function DataDiscoveryPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { requestConsent } = useConsent();
  const { addRawData, clearRawData, rawData } = useRawData();

  const [step, setStep] = useState<Step>('ID_VERIFICATION');
  const [mockId, setMockId] = useState('');
  const [selectedProfileId, setSelectedProfileId] = useState<DemoProfileId | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const [providerStatus, setProviderStatus] = useState<Record<string, ProviderStatus>>({});
  const [providerMessage, setProviderMessage] = useState<Record<string, string>>({});

  const [viewingProvider, setViewingProvider] = useState<ProviderConfig | null>(null);

  // Kick off the connection flow when reaching the progress step
  useEffect(() => {
    if (step === 'CONNECTION_PROGRESS') {
      runConnectionFlow();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  /* ─── Profile selection ─────────────────────────────────── */

  const handleSelectDemoProfile = (profile: DemoProfile) => {
    setSelectedProfileId(profile.id);
    setMockId(profile.mockAadhaar);
    demoProfileStore.setProfile(profile.id);
  };

  const handleManualIdChange = (val: string) => {
    setMockId(val);
    // If entered manually, check if matches any demo profile, else clear active profile
    const match = DEMO_PROFILES.find(p => p.mockAadhaar.replace(/\s+/g, '') === val.replace(/\s+/g, ''));
    if (match) {
      setSelectedProfileId(match.id);
      demoProfileStore.setProfile(match.id);
    } else {
      setSelectedProfileId(null);
      demoProfileStore.clear();
    }
  };

  /* ─── Step handlers ─────────────────────────────────────── */

  const handleVerify = () => {
    if (!mockId.trim()) return;
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setStep('CONSENT_REVIEW');
    }, 1200);
  };

  const handleGrantConsent = async () => {
    // Clear previous data before starting fresh connection
    clearRawData();

    const uniqueConnectorIds = Array.from(new Set(MOCK_PROVIDERS.map(p => p.connectorId)));
    for (const connectorId of uniqueConnectorIds) {
      const relatedProviders = MOCK_PROVIDERS.filter(p => p.connectorId === connectorId);
      await requestConsent({
        dataSourceId: connectorId,
        dataCategories: relatedProviders.map(p => p.name),
        purpose: 'Environmental activity analysis',
        expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });
    }
    setStep('CONNECTION_PROGRESS');
  };

  const runConnectionFlow = async () => {
    if (!user) return;

    // Init all to WAITING
    const initStatus: Record<string, ProviderStatus> = {};
    const initMsg: Record<string, string> = {};
    MOCK_PROVIDERS.forEach(p => { initStatus[p.id] = 'WAITING'; initMsg[p.id] = ''; });
    setProviderStatus(initStatus);
    setProviderMessage(initMsg);

    const uniqueConnectorIds = Array.from(new Set(MOCK_PROVIDERS.map(p => p.connectorId)));

    for (const connectorId of uniqueConnectorIds) {
      const related = MOCK_PROVIDERS.filter(p => p.connectorId === connectorId);

      // 1. AUTHENTICATING
      related.forEach(p => {
        setProviderStatus(prev => ({ ...prev, [p.id]: 'AUTHENTICATING' }));
        setProviderMessage(prev => ({ ...prev, [p.id]: p.statusMessages.AUTHENTICATING }));
      });
      await delay(600);

      // 2. CONSENT_VERIFIED
      related.forEach(p => {
        setProviderStatus(prev => ({ ...prev, [p.id]: 'CONSENT_VERIFIED' }));
        setProviderMessage(prev => ({ ...prev, [p.id]: p.statusMessages.CONSENT_VERIFIED }));
      });
      await delay(450);

      // 3. REQUESTING_DATA
      related.forEach(p => {
        setProviderStatus(prev => ({ ...prev, [p.id]: 'REQUESTING_DATA' }));
        setProviderMessage(prev => ({ ...prev, [p.id]: p.statusMessages.REQUESTING_DATA }));
      });
      await delay(400);

      // 4. FETCHING — actual connector call
      related.forEach(p => {
        setProviderStatus(prev => ({ ...prev, [p.id]: 'FETCHING' }));
        setProviderMessage(prev => ({ ...prev, [p.id]: p.statusMessages.FETCHING }));
      });

      try {
        const records = await dataConnectorService.fetchAuthorizedData(user.id, connectorId);
        
        if (records.length > 0) {
          addRawData(records);

          // Evaluate each related sub-provider individually based on records
          related.forEach(p => {
            const subRecords = getRecordsForProvider(p, records);
            setProviderStatus(prev => ({
              ...prev,
              [p.id]: subRecords.length > 0 ? 'SUCCESS' : 'NO_DATA'
            }));
            setProviderMessage(prev => ({ ...prev, [p.id]: '' }));
          });
        } else {
          // No records for this connector at all
          related.forEach(p => {
            setProviderStatus(prev => ({ ...prev, [p.id]: 'NO_DATA' }));
            setProviderMessage(prev => ({ ...prev, [p.id]: '' }));
          });
        }
      } catch (err) {
        console.error(`Failed to fetch from ${connectorId}`, err);
        related.forEach(p => {
          setProviderStatus(prev => ({ ...prev, [p.id]: 'ERROR' }));
          setProviderMessage(prev => ({ ...prev, [p.id]: '' }));
        });
      }

      await delay(350);
    }

    // Transition to results
    await delay(700);
    setStep('RESULTS_SUMMARY');
  };

  const handleRestartDiscovery = () => {
    clearRawData();
    demoProfileStore.clear();
    setSelectedProfileId(null);
    setMockId('');
    setStep('ID_VERIFICATION');
  };

  /* ─── Render ────────────────────────────────────────────── */

  const successCount = Object.values(providerStatus).filter(s => s === 'SUCCESS').length;
  const noDataCount = Object.values(providerStatus).filter(s => s === 'NO_DATA').length;
  const errorCount = Object.values(providerStatus).filter(s => s === 'ERROR').length;
  const activeProfile = DEMO_PROFILES.find(p => p.id === selectedProfileId);

  return (
    <PageContainer>
      <div className={cn('mx-auto w-full transition-all duration-300', step === 'RESULTS_SUMMARY' ? 'max-w-4xl' : 'max-w-2xl')}>
        <AnimatePresence mode="wait">

        {/* ═══════ STEP 1: IDENTITY VERIFICATION ═══════ */}
        {step === 'ID_VERIFICATION' && (
          <motion.div key="step-id" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}
            className="flex flex-col items-center text-center gap-6"
          >
            <div className="flex flex-col items-center gap-3">
              <div className="size-14 rounded-[2px] bg-cl-surface border border-cl-border flex items-center justify-center">
                <Fingerprint className="size-7 text-cl-accent" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-cl-text tracking-tight">Connect Your Environmental Data</h1>
              <p className="text-cl-text-secondary max-w-lg text-sm leading-relaxed">
                To discover and retrieve your available environmental and compliance information, CarbonLens needs to verify your identity and obtain your consent to request data from connected providers.
              </p>
            </div>

            {/* Prototype Disclaimer */}
            <div className="bg-amber-50 border border-amber-200 rounded-[2px] p-4 w-full flex items-start gap-3 text-left">
              <AlertTriangle className="size-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-900">Mock Prototype Environment</p>
                <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                  This is a simulated identity verification. No real personal data is accessed. Use a demo profile below or enter any mock identifier to test the connection pipeline.
                </p>
              </div>
            </div>

            {/* Demo Profile Selector */}
            <div className="w-full flex flex-col gap-3 text-left">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-cl-text flex items-center gap-2">
                    <Sparkles className="size-4 text-cl-accent" />
                    Try a Demo Profile
                  </h2>
                  <p className="text-xs text-cl-text-secondary mt-0.5">
                    Select a realistic profile to test different environmental usage patterns and API responses.
                  </p>
                </div>
                {selectedProfileId && (
                  <button
                    onClick={() => {
                      setSelectedProfileId(null);
                      setMockId('');
                      demoProfileStore.clear();
                    }}
                    className="text-xs text-cl-accent hover:underline cursor-pointer"
                  >
                    Clear selection
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEMO_PROFILES.map(profile => {
                  const isSelected = selectedProfileId === profile.id;
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => handleSelectDemoProfile(profile)}
                      className={`p-4 rounded-[2px] border text-left transition-all relative flex flex-col justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-cl-accent/5 border-cl-accent shadow-xs'
                          : 'bg-cl-surface border border-cl-border hover:border-cl-accent/50 hover:bg-cl-bg-alt'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-sm text-cl-text">{profile.name}</h3>
                          {isSelected && (
                            <Badge variant="accent" className="text-[10px] py-0.5 px-2">Selected</Badge>
                          )}
                        </div>
                        <p className="text-xs text-cl-text-secondary mt-1 leading-relaxed">
                          {profile.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-cl-border/50">
                        {profile.highlights.map(h => (
                          <span key={h} className="text-[10px] px-2 py-0.5 bg-cl-bg-alt border border-cl-border rounded-[2px] text-cl-text-secondary font-medium">
                            {h}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Manual input & continue card */}
            <div className="bg-cl-surface border border-cl-border rounded-[2px] p-6 w-full flex flex-col gap-4 text-left shadow-xs">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-cl-text-secondary mb-2">
                  Mock Aadhaar / Identity Number
                </label>
                <input
                  type="text"
                  className="w-full px-3.5 py-2.5 rounded-[2px] border border-cl-border bg-cl-bg-alt text-cl-text text-sm placeholder:text-cl-text-muted focus:border-cl-text focus:bg-cl-surface transition-all outline-none"
                  placeholder="e.g. 1234 5678 9012 or select a demo profile above"
                  value={mockId}
                  onChange={e => handleManualIdChange(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleVerify()}
                />
                {activeProfile && (
                  <p className="text-xs text-cl-accent mt-2 flex items-center gap-1.5 font-medium">
                    <UserCheck className="size-3.5" />
                    Selected: {activeProfile.name} ({activeProfile.subtitle})
                  </p>
                )}
              </div>

              <Button
                size="lg"
                className="w-full"
                onClick={handleVerify}
                disabled={!mockId.trim() || isVerifying}
                isLoading={isVerifying}
              >
                {isVerifying ? 'Verifying Identity…' : 'Continue to Consent Review'}
              </Button>
            </div>

            <p className="text-xs text-cl-text-muted max-w-md leading-relaxed">
              Your identity information is used only to simulate provider matching in this prototype. It is never stored as your CarbonLens internal user ID.
            </p>
          </motion.div>
        )}

        {/* ═══════ STEP 2: CONSENT REVIEW ═══════ */}
        {step === 'CONSENT_REVIEW' && (
          <motion.div key="step-consent" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Badge variant="accent" className="w-fit">
                  <ShieldCheck className="size-3.5" /> Data Consent Review
                </Badge>
                {activeProfile && (
                  <span className="text-xs text-cl-text-secondary font-medium bg-cl-surface px-2.5 py-1 rounded-[2px] border border-cl-border">
                    Profile: <strong className="text-cl-text">{activeProfile.name}</strong>
                  </span>
                )}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-cl-text tracking-tight">Review Data Request</h1>
              <p className="text-cl-text-secondary text-sm leading-relaxed max-w-2xl">
                CarbonLens will attempt to retrieve the following categories of authorized information from connected providers. Review each category and the reason for the request.
              </p>
            </div>

            <div className="bg-cl-surface border border-cl-border rounded-[2px] divide-y divide-cl-border overflow-hidden">
              {MOCK_PROVIDERS.map(p => (
                <div key={p.id} className="p-4 md:p-5 flex gap-4 items-start">
                  <CheckCircle2 className="size-5 text-cl-success shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-sm text-cl-text">{p.name}</h3>
                    <p className="text-xs text-cl-text-secondary mt-1 leading-relaxed">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-cl-bg-alt p-6 rounded-[2px] border border-cl-border">
              <p className="text-xs text-cl-text-secondary max-w-md leading-relaxed">
                By continuing, you grant CarbonLens temporary consent to request this data on your behalf. You can revoke consent at any time from the Data Sources page.
              </p>
              <Button size="lg" onClick={handleGrantConsent} icon={<ArrowRight className="size-4" />} iconPosition="right" className="shrink-0">
                Authorize and Continue
              </Button>
            </div>
          </motion.div>
        )}

        {/* ═══════ STEP 3: CONNECTION PROGRESS ═══════ */}
        {step === 'CONNECTION_PROGRESS' && (
          <motion.div key="step-progress" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}
            className="flex flex-col gap-6"
          >
            <div className="text-center flex flex-col gap-2 items-center">
              <div className="size-12 rounded-[2px] bg-cl-accent/10 border border-cl-accent/20 flex items-center justify-center">
                <Server className="size-6 text-cl-accent" />
              </div>
              <h1 className="text-2xl font-bold text-cl-text tracking-tight">Connecting your environmental data</h1>
              <p className="text-cl-text-secondary text-sm max-w-lg">
                We are securely requesting your authorized information from available providers.
              </p>
              {activeProfile && (
                <span className="text-xs text-cl-text-secondary bg-cl-surface px-2.5 py-1 rounded-[2px] border border-cl-border">
                  Active Demo Profile: <strong className="text-cl-text">{activeProfile.name}</strong>
                </span>
              )}
            </div>

            <div className="bg-cl-surface border border-cl-border rounded-[2px] overflow-hidden">
              {/* Identity verified header */}
              <div className="flex items-center gap-3.5 p-4 border-b border-cl-border bg-cl-success-soft">
                <div className="size-8 rounded-[2px] bg-cl-success text-cl-surface flex items-center justify-center">
                  <CheckCircle2 className="size-4.5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-cl-text">Identity Verified</h3>
                  <p className="text-xs text-cl-text-secondary">Your identity has been verified successfully.</p>
                </div>
              </div>

              {/* Provider rows */}
              <div className="divide-y divide-cl-border">
                {MOCK_PROVIDERS.map(p => {
                  const status = providerStatus[p.id] || 'WAITING';
                  const msg = providerMessage[p.id] || '';
                  const isActive = status !== 'WAITING' && status !== 'SUCCESS' && status !== 'NO_DATA' && status !== 'ERROR';

                  return (
                    <motion.div
                      key={p.id}
                      className={`p-4 flex items-start justify-between gap-4 transition-colors duration-300 ${isActive ? 'bg-cl-accent/[0.04]' : ''}`}
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="mt-0.5 w-5 flex justify-center shrink-0">
                          <StatusIcon status={status} />
                        </div>
                        <div className="min-w-0">
                          <span className={`font-semibold text-sm block ${status === 'WAITING' ? 'text-cl-text-secondary' : 'text-cl-text'}`}>
                            {p.name}
                          </span>
                          {msg && (
                            <motion.p
                              key={msg}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="text-xs text-cl-text-secondary mt-0.5"
                            >
                              {msg}
                            </motion.p>
                          )}
                        </div>
                      </div>
                      <span className={`text-[11px] uppercase tracking-wider font-bold shrink-0 mt-0.5 ${getStatusColor(status)}`}>
                        {STATUS_LABELS[status]}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* ═══════ STEP 4: RESULTS SUMMARY ═══════ */}
        {step === 'RESULTS_SUMMARY' && (
          <motion.div key="step-results" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}
            className="flex flex-col gap-6"
          >
            {/* Header */}
            <div className="flex flex-col gap-2 text-center items-center">
              <div className="size-14 rounded-[2px] bg-cl-success-soft border border-cl-success/20 flex items-center justify-center mb-1">
                <Database className="size-7 text-cl-success" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-cl-text tracking-tight">Your Environmental Data Is Ready</h1>
              <p className="text-cl-text-secondary text-sm max-w-lg leading-relaxed">
                We successfully retrieved the following authorized information. CarbonLens can now use your data to build your environmental activity profile.
              </p>
              {activeProfile && (
                <div className="flex items-center gap-2 bg-cl-surface px-3 py-1 rounded-[2px] border border-cl-border text-xs text-cl-text-secondary">
                  <UserCheck className="size-3.5 text-cl-accent" />
                  Demonstration Profile: <strong className="text-cl-text">{activeProfile.name}</strong>
                </div>
              )}
            </div>

            {/* Completion stats */}
            <div className="flex justify-center gap-8 py-4 bg-cl-surface border border-cl-border rounded-[2px]">
              <div className="text-center">
                <p className="text-2xl font-bold text-cl-text">{MOCK_PROVIDERS.length}</p>
                <p className="text-[11px] text-cl-text-muted uppercase tracking-wider mt-0.5">Sources</p>
              </div>
              <div className="w-px bg-cl-border" />
              <div className="text-center">
                <p className="text-2xl font-bold text-cl-success">{successCount}</p>
                <p className="text-[11px] text-cl-text-muted uppercase tracking-wider mt-0.5">Connected</p>
              </div>
              {noDataCount > 0 && (
                <>
                  <div className="w-px bg-cl-border" />
                  <div className="text-center">
                    <p className="text-2xl font-bold text-cl-text-secondary">{noDataCount}</p>
                    <p className="text-[11px] text-cl-text-muted uppercase tracking-wider mt-0.5">No Data</p>
                  </div>
                </>
              )}
              {errorCount > 0 && (
                <>
                  <div className="w-px bg-cl-border" />
                  <div className="text-center">
                    <p className="text-2xl font-bold text-red-500">{errorCount}</p>
                    <p className="text-[11px] text-cl-text-muted uppercase tracking-wider mt-0.5">Errors</p>
                  </div>
                </>
              )}
            </div>

            {/* Provider results */}
            <div className="bg-cl-surface border border-cl-border rounded-[2px] divide-y divide-cl-border overflow-hidden">
              {MOCK_PROVIDERS.map(p => {
                const records = getRecordsForProvider(p, rawData);
                const hasData = records.length > 0;
                const summary = buildProviderSummary(p, records);

                return (
                  <div key={p.id} className="p-4 md:p-5 flex items-start justify-between gap-4">
                    <div className="flex gap-3.5 items-start min-w-0">
                      {hasData ? (
                        <CheckCircle2 className="size-5 text-cl-success shrink-0 mt-0.5" />
                      ) : (
                        <Minus className="size-5 text-cl-text-muted shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-cl-text">{p.name}</h3>
                        <p className="text-xs text-cl-text-secondary mt-0.5 leading-relaxed">{summary}</p>
                      </div>
                    </div>
                    {hasData && (
                      <Button variant="outline" size="sm" className="shrink-0" onClick={() => setViewingProvider(p)}>
                        View Details
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row justify-center items-center gap-3 pt-2">
              <Button
                variant="outline"
                size="lg"
                onClick={handleRestartDiscovery}
                icon={<RotateCcw className="size-4" />}
              >
                Try Another Profile
              </Button>
              <Button
                size="lg"
                onClick={() => navigate(APP_ROUTES.DASHBOARD)}
                icon={<ArrowRight className="size-4" />}
                iconPosition="right"
              >
                Continue to Dashboard
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════ DATA DETAIL MODAL ═══════ */}
      <AnimatePresence>
        {viewingProvider && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={() => setViewingProvider(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="bg-cl-surface border border-cl-border rounded-[2px] p-6 w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-cl-text">{viewingProvider.name}</h2>
                  <p className="text-xs text-cl-text-secondary mt-0.5">Fetched data details and provenance</p>
                </div>
                <button onClick={() => setViewingProvider(null)} className="p-1.5 hover:bg-cl-bg-alt rounded-[2px] transition-colors cursor-pointer">
                  <X className="size-5 text-cl-text-secondary" />
                </button>
              </div>

              <div className="flex flex-col gap-4">
                {getRecordsForProvider(viewingProvider, rawData).map(record => (
                  <DetailCard key={record.id} record={record} />
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>
    </PageContainer>
  );
}

/* ─── Detail Card ──────────────────────────────────────────── */

function DetailCard({ record }: { record: RawEnvironmentalData }) {
  const fields = formatRecordFields(record);

  return (
    <div className="bg-cl-bg-alt rounded-[2px] border border-cl-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-3.5 border-b border-cl-border">
        <Badge variant="accent">{record.category.replace('_', ' ')}</Badge>
        <span className="text-xs text-cl-text-muted font-mono">{record.id}</span>
      </div>

      {/* Human-readable fields */}
      <div className="p-4 grid grid-cols-2 gap-x-6 gap-y-3">
        {fields.map(f => (
          <div key={f.label} className={f.wide ? 'col-span-2' : ''}>
            <span className="text-[11px] text-cl-text-muted uppercase tracking-wider block mb-0.5">{f.label}</span>
            <span className="text-sm font-semibold text-cl-text">{f.value}</span>
          </div>
        ))}
      </div>

      {/* Provenance footer */}
      <div className="p-3.5 border-t border-cl-border bg-cl-surface grid grid-cols-2 gap-3">
        <div>
          <span className="text-[10px] text-cl-text-muted uppercase tracking-wider block mb-0.5">Source Provider</span>
          <span className="text-xs font-medium text-cl-text">{record.sourceId}</span>
        </div>
        <div>
          <span className="text-[10px] text-cl-text-muted uppercase tracking-wider block mb-0.5">Retrieved</span>
          <span className="text-xs font-medium text-cl-text">
            {record.fetchedAt ? new Date(record.fetchedAt).toLocaleString() : 'Just now'}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-cl-text-muted uppercase tracking-wider block mb-0.5">Verification</span>
          <span className="text-xs font-medium text-cl-text">Mock Provider Record</span>
        </div>
        <div>
          <span className="text-[10px] text-cl-text-muted uppercase tracking-wider block mb-0.5">Consent ID</span>
          <span className="text-xs font-medium text-cl-text font-mono">{record.consentId}</span>
        </div>
      </div>
    </div>
  );
}

/* ─── Record field formatting ──────────────────────────────── */

interface Field { label: string; value: string; wide?: boolean }

function formatRecordFields(record: RawEnvironmentalData): Field[] {
  const d = record.rawData as any;

  switch (record.category) {
    case 'ELECTRICITY':
      return [
        { label: 'Billing Period', value: `${fmtDate(d.billingPeriodStart)} — ${fmtDate(d.billingPeriodEnd)}` },
        { label: 'Consumption', value: `${d.consumptionKwh} kWh` },
        { label: 'Meter Category', value: d.meterCategory },
      ];
    case 'VEHICLE':
      return [
        { label: 'Vehicle Category', value: d.vehicleCategory === 'CAR' ? 'Car' : d.vehicleCategory === '2W' ? 'Two-Wheeler' : d.vehicleCategory },
        { label: 'Fuel Type', value: d.fuelType },
        { label: 'Registration State', value: d.registrationState },
        ...(d.pucValidUntil ? [{ label: 'PUC Valid Until', value: fmtDate(d.pucValidUntil) }] : []),
        ...(d.fitnessValidUntil ? [{ label: 'Fitness Valid Until', value: fmtDate(d.fitnessValidUntil) }] : []),
      ];
    case 'LPG':
      return [
        { label: 'Cylinder Type', value: d.cylinderType === 'DOMESTIC_14_2KG' ? 'Domestic LPG (14.2 kg)' : d.cylinderType },
        { label: 'Quantity', value: `${d.quantityKg} kg` },
        { label: 'Delivery Date', value: fmtDate(d.deliveryDate) },
      ];
    case 'FUEL':
      return [
        { label: 'Fuel Type', value: d.fuelType },
        { label: 'Quantity', value: `${d.quantityLiters} litres` },
        { label: 'Purchase Date', value: fmtDate(d.purchaseDate) },
      ];
    case 'PUBLIC_TRANSPORT':
      return [
        { label: 'Transit System', value: d.transitSystem },
        { label: 'Journeys', value: `${d.journeys}` },
        ...(d.totalDistanceKm ? [{ label: 'Total Distance', value: `${d.totalDistanceKm} km` }] : []),
        { label: 'Period', value: `${fmtDate(d.periodStart)} — ${fmtDate(d.periodEnd)}` },
      ];
    default:
      return [{ label: 'Raw Data', value: JSON.stringify(d, null, 2), wide: true }];
  }
}

function fmtDate(d: any): string {
  try {
    return new Date(d).toLocaleDateString('en-IN', { month: 'short', year: 'numeric', day: 'numeric' });
  } catch { return String(d); }
}

function delay(ms: number) {
  return new Promise(res => setTimeout(res, ms));
}
