import React, { useId } from 'react';
import { AreaChart, Area, ResponsiveContainer, YAxis, Tooltip } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

export function MiniSparkline({ data = [], color, height = 44 }) {
  const uid = useId().replace(/:/g, '');
  const gradientId = `sparkline-grad-${uid}`;
  const { palette } = useTheme();
  const activeColor = color || palette.accent;

  if (!data || data.length === 0) {
    return (
      <div className="w-28 h-10 flex items-center justify-center text-[10px] text-dark-muted font-mono">
        No data
      </div>
    );
  }

  const chartData = data.map((item, idx) => ({
    name: item.dayOfWeek || `D${idx + 1}`,
    value: item.consistencyPercentage != null ? item.consistencyPercentage : 0,
    due: item.tasksDue || 0,
    done: item.tasksCompleted || 0,
  }));

  return (
    <div className="w-28 md:w-32 relative" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={activeColor} stopOpacity={0.32} />
              <stop offset="100%" stopColor={activeColor} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <YAxis domain={[0, 100]} hide />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const p = payload[0].payload;
                return (
                  <div className="bg-dark-elevated border border-dark-border px-2.5 py-1 rounded-lg text-[10px] text-dark-text shadow-elevated pointer-events-none tabular-nums">
                    <span className="font-semibold text-lime">{p.name}: </span>
                    <span>{p.value}%</span>
                  </div>
                );
              }
              return null;
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={activeColor}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
            isAnimationActive={true}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
