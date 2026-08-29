import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Beaker, TrendingDown, AlertTriangle } from 'lucide-react';
import { useRawData } from '@/contexts/RawDataContext';
import { simulatorEngine } from '@/infrastructure/engine/SimulatorEngine';
import type { SimulationScenario } from '@/domain/models/Simulation';

export function WhatIfSimulator() {
  const { normalizedActivities, summary } = useRawData();
  
  // State for the sliders
  const [elecReduction, setElecReduction] = useState<number>(0);
  const [carToTransit, setCarToTransit] = useState<number>(0);

  // Derive the active scenario
  const scenario = useMemo<SimulationScenario>(() => {
    // If both are 0, no scenario
    if (elecReduction > 0) {
      return {
        id: 'reduce_electricity',
        title: 'Reduce Electricity',
        description: `Reduce electricity usage by ${elecReduction}%`,
        category: 'ELECTRICITY',
        parameters: { percent: elecReduction }
      };
    }
    if (carToTransit > 0) {
      return {
        id: 'swap_car_for_transit',
        title: 'Swap Car for Transit',
        description: `Swap ${carToTransit}% of car trips for Metro`,
        category: 'TRANSPORT',
        parameters: { percent: carToTransit }
      };
    }
    return {
      id: 'none',
      title: 'None',
      description: 'None',
      category: 'ALL',
      parameters: {}
    };
  }, [elecReduction, carToTransit]);

  // Run the simulation
  const result = useMemo(() => {
    if (scenario.id === 'none' || normalizedActivities.length === 0) return null;
    return simulatorEngine.simulate(normalizedActivities, scenario);
  }, [scenario, normalizedActivities]);

  return (
    <Card className="border-cl-accent/20 shadow-sm overflow-hidden">
      <div className="bg-cl-accent text-cl-surface px-4 py-2 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider">
        <Beaker className="size-3.5" />
        What-If Simulator
      </div>
      
      <CardHeader className="pb-3 border-b border-cl-border bg-cl-bg-alt/50">
        <CardTitle className="text-base">Test Scenarios</CardTitle>
        <p className="text-xs text-cl-text-secondary mt-1">
          Adjust sliders to see the deterministic impact of lifestyle changes on your baseline.
        </p>
      </CardHeader>
      
      <CardContent className="p-4 flex flex-col gap-5">
        
        {/* Warning Badge */}
        <div className="flex items-start gap-2 bg-cl-warning/10 text-cl-warning-hover p-2.5 rounded-[2px] border border-cl-warning/20">
          <AlertTriangle className="size-4 shrink-0 mt-0.5" />
          <p className="text-[10px] leading-tight font-medium">
            <strong>SIMULATED DATA:</strong> This tool performs hypothetical calculations. It does NOT alter your actual environmental ledger or historical records.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-4">
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <label htmlFor="elec-slider">Reduce Electricity by {elecReduction}%</label>
            </div>
            <input 
              id="elec-slider"
              type="range" 
              min="0" max="50" step="5"
              value={elecReduction}
              onChange={(e) => {
                setElecReduction(Number(e.target.value));
                if (Number(e.target.value) > 0) setCarToTransit(0);
              }}
              className="w-full accent-cl-accent"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <label htmlFor="car-slider">Swap {carToTransit}% Car Travel to Metro</label>
            </div>
            <input 
              id="car-slider"
              type="range" 
              min="0" max="100" step="10"
              value={carToTransit}
              onChange={(e) => {
                setCarToTransit(Number(e.target.value));
                if (Number(e.target.value) > 0) setElecReduction(0);
              }}
              className="w-full accent-cl-accent"
            />
          </div>
        </div>

        {/* Results */}
        <div className="bg-cl-surface border border-cl-border rounded-[2px] p-3 flex flex-col gap-3">
          <h4 className="text-xs font-bold text-cl-text border-b border-cl-border pb-2">Projected Impact</h4>
          
          <div className="grid grid-cols-2 gap-3 text-center">
            <div>
              <div className="text-[10px] text-cl-text-muted font-semibold uppercase mb-1">Baseline</div>
              <div className="text-sm font-mono text-cl-text-secondary">
                {summary.totalKgCo2e} kg
              </div>
            </div>
            <div>
              <div className="text-[10px] text-cl-text-muted font-semibold uppercase mb-1">Simulated</div>
              <div className="text-sm font-mono font-bold text-cl-accent">
                {result ? result.simulatedTotalKg : summary.totalKgCo2e} kg
              </div>
            </div>
          </div>

          {result && result.reductionKg > 0 && (
            <div className="mt-1 pt-3 border-t border-cl-border flex items-center justify-center gap-2 text-cl-success">
              <TrendingDown className="size-4" />
              <span className="text-xs font-bold">
                -{result.reductionKg} kg CO₂e potential savings
              </span>
            </div>
          )}
          
          {!result && (
             <div className="mt-1 pt-3 border-t border-cl-border flex items-center justify-center">
               <span className="text-[10px] font-medium text-cl-text-muted">
                 Adjust a slider to simulate impact
               </span>
             </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
