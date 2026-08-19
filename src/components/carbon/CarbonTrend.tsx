import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { MonthlyDataPoint } from '@/types/carbon';

interface CarbonTrendProps {
  data: MonthlyDataPoint[];
  className?: string;
}

function CarbonTrend({ data, className }: CarbonTrendProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className={cn('w-full h-[260px]', className)}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="carbonGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="oklch(0.75 0.15 55)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="oklch(0.75 0.15 55)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="oklch(0.25 0.005 250)"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            tick={{ fill: 'oklch(0.50 0 0)', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: 'oklch(0.50 0 0)', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `${(v / 1000).toFixed(1)}t`}
          />
          <Tooltip
            content={({ payload, label }) => {
              if (!payload?.length) return null;
              const value = payload[0].value as number;
              return (
                <div className="bg-cl-surface-elevated border border-cl-border rounded-lg px-3 py-2 shadow-lg">
                  <p className="text-xs text-cl-text-muted">{label}</p>
                  <p className="text-sm font-semibold text-cl-text">
                    {(value / 1000).toFixed(2)} tCO₂e
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="oklch(0.75 0.15 55)"
            strokeWidth={2}
            fill="url(#carbonGradient)"
            dot={false}
            activeDot={{
              r: 5,
              fill: 'oklch(0.75 0.15 55)',
              stroke: 'oklch(0.14 0.005 250)',
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

export { CarbonTrend };
