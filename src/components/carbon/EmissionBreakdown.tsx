import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { EmissionBreakdown as BreakdownType } from '@/types/carbon';
import { EMISSION_CATEGORY_COLORS } from '@/types/carbon';

interface EmissionBreakdownProps {
  data: BreakdownType[];
  className?: string;
}

function EmissionBreakdown({ data, className }: EmissionBreakdownProps) {
  const chartData = data.map((item) => ({
    name: item.label,
    value: item.percentage,
    color: EMISSION_CATEGORY_COLORS[item.category],
    category: item.category,
    kgCO2: item.value,
  }));

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className={cn('flex flex-col gap-4', className)}
    >
      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* Donut Chart */}
        <div className="relative size-48 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius="65%"
                outerRadius="90%"
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
                animationBegin={200}
                animationDuration={800}
              >
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ payload }) => {
                  if (!payload?.length) return null;
                  const item = payload[0].payload;
                  return (
                    <div className="bg-cl-surface-elevated border border-cl-border rounded-lg px-3 py-2 shadow-lg">
                      <p className="text-sm font-medium text-cl-text">{item.name}</p>
                      <p className="text-xs text-cl-text-secondary">{item.kgCO2} kgCO₂e</p>
                    </div>
                  );
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-cl-text">
              {(total / 1000).toFixed(2)}
            </span>
            <span className="text-[10px] font-medium text-cl-text-muted uppercase tracking-wider">
              tCO₂e
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-3 w-full">
          {data.map((item) => (
            <div key={item.category} className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="size-3 rounded-full shrink-0"
                  style={{ backgroundColor: EMISSION_CATEGORY_COLORS[item.category] }}
                />
                <span className="text-sm text-cl-text-secondary">{item.label}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-cl-text">{item.percentage}%</span>
                <span className={cn(
                  'text-xs font-medium',
                  item.trend < 0 ? 'text-cl-success' : item.trend > 0 ? 'text-cl-danger' : 'text-cl-text-muted'
                )}>
                  {item.trend > 0 ? '+' : ''}{item.trend.toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export { EmissionBreakdown };
