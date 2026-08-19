import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowRight, Lock } from 'lucide-react';

import { useDataSources } from '@/context/DataSourceContext';
import { DataSourceCard } from '@/components/carbon/DataSourceCard';
import { ConnectionSequence } from '@/components/carbon/ConnectionSequence';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { APP_ROUTES } from '@/config/routes';

export function ConsentPage() {
  const navigate = useNavigate();
  const {
    sources,
    connectAll,
    isConnecting,
    isConnected,
    hasCompletedSetup,
  } = useDataSources();

  // If already connected and setup completed, redirect back to dashboard
  useEffect(() => {
    if (isConnected && hasCompletedSetup && !isConnecting) {
      const timer = setTimeout(() => {
        navigate(APP_ROUTES.DASHBOARD);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isConnected, hasCompletedSetup, isConnecting, navigate]);

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-8 py-8">
      {/* Header */}
      <div className="flex flex-col gap-3 text-center items-center">
        <Badge variant="accent" className="w-fit">
          <ShieldCheck className="size-3.5" />
          Consent Layer
        </Badge>
        <h1 className="text-3xl font-bold text-cl-text">Connect Your Data</h1>
        <p className="text-cl-text-secondary max-w-lg">
          CarbonLens requires access to your utility and mobility data to generate personalized carbon intelligence. You have full control over what you share.
        </p>
      </div>

      {/* Demo Banner */}
      <div className="bg-cl-surface-elevated border border-cl-border rounded-xl p-4 flex items-start gap-3">
        <Lock className="size-5 text-cl-accent shrink-0 mt-0.5" />
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold text-cl-text">Demo Environment</h3>
          <p className="text-xs text-cl-text-secondary leading-relaxed">
            You are in a simulated prototype environment. Connecting below will fetch deterministic mock data from simulated API providers. No real personal data is accessed.
          </p>
        </div>
      </div>

      <div className="grid gap-4">
        {!isConnecting && !isConnected ? (
          /* Consent Cards */
          sources.map((source) => (
            <DataSourceCard key={source.type} source={source} />
          ))
        ) : (
          /* Animated Connection Sequence */
          <div className="bg-cl-surface border border-cl-border rounded-xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-cl-text-secondary mb-6">
              Establishing Connections
            </h2>
            <ConnectionSequence sources={sources} />
          </div>
        )}
      </div>

      {/* Action */}
      {!isConnected && (
        <div className="flex flex-col items-center gap-4 pt-4">
          <Button
            size="lg"
            className="w-full sm:w-auto min-w-[200px]"
            isLoading={isConnecting}
            onClick={connectAll}
            icon={<ArrowRight className="size-4" />}
            iconPosition="right"
          >
            {isConnecting ? 'Connecting...' : 'Authorize & Connect All'}
          </Button>
          <p className="text-[10px] text-cl-text-muted text-center max-w-sm">
            By connecting, you agree to our simulated terms of service and consent to data processing for demonstration purposes.
          </p>
        </div>
      )}

      {/* Success State */}
      {isConnected && !isConnecting && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-3 pt-6"
        >
          <div className="size-12 rounded-full bg-cl-success-soft flex items-center justify-center mb-2">
            <ShieldCheck className="size-6 text-cl-success" />
          </div>
          <h3 className="text-lg font-semibold text-cl-text">Data Connected Successfully</h3>
          <p className="text-sm text-cl-text-secondary">Redirecting to your intelligence dashboard...</p>
        </motion.div>
      )}
    </div>
  );
}
