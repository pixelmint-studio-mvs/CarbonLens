import { useState } from 'react';
import { RefreshCw, Database } from 'lucide-react';

import { useDataSources } from '@/context/DataSourceContext';
import { DataSourceCard } from '@/components/carbon/DataSourceCard';
import { SourceDetailDrawer } from '@/components/carbon/SourceDetailDrawer';
import { IntelligenceTimeline } from '@/components/carbon/IntelligenceTimeline';
import { Button } from '@/components/ui/Button';
import type { DataSourceState } from '@/types/data-source';

export function DataSourcesPage() {
  const { sources, vehicle, electricity, gas, syncAll, isSyncing, timeline } = useDataSources();

  const [selectedSource, setSelectedSource] = useState<DataSourceState | null>(null);

  const handleSourceClick = (source: DataSourceState) => {
    setSelectedSource(source);
  };

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-cl-text flex items-center gap-2">
            <Database className="size-6 text-cl-accent" />
            Connected Data Sources
          </h1>
          <p className="text-sm text-cl-text-secondary">
            Manage your connected data providers and API integrations.
          </p>
        </div>
        <Button
          variant="secondary"
          icon={<RefreshCw className="size-4" />}
          isLoading={isSyncing}
          onClick={syncAll}
        >
          Sync All Data
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content — Sources */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sources.map((source) => (
              <DataSourceCard
                key={source.type}
                source={source}
                onClick={() => handleSourceClick(source)}
              />
            ))}
          </div>

          <div className="mt-4 p-4 bg-cl-surface-elevated rounded-xl border border-cl-border">
            <h3 className="text-sm font-semibold text-cl-text mb-2">Simulated Data Environment</h3>
            <p className="text-xs text-cl-text-secondary leading-relaxed">
              This environment uses mock API providers. Syncing data retrieves deterministic, pre-configured values to demonstrate the CarbonLens real-time intelligence pipeline.
            </p>
          </div>
        </div>

        {/* Sidebar — Timeline */}
        <div className="flex flex-col gap-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-cl-text-secondary">
            Sync Activity
          </h2>
          <div className="bg-cl-surface border border-cl-border rounded-xl p-5 min-h-[400px]">
            {timeline.length > 0 ? (
              <IntelligenceTimeline events={timeline} maxItems={12} />
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-cl-text-muted">
                No recent sync activity
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detail Drawer */}
      <SourceDetailDrawer
        open={selectedSource !== null}
        onClose={() => setSelectedSource(null)}
        source={selectedSource}
        vehicle={vehicle}
        electricity={electricity}
        gas={gas}
        onRefresh={() => {
          setSelectedSource(null);
          syncAll();
        }}
      />
    </div>
  );
}
