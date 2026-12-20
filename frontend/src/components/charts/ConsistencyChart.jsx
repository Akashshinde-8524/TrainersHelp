import React, { useId } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { formatShortDate, formatDate } from '../../utils/formatters';
import { useTheme } from '../../context/ThemeContext';

export function ConsistencyChart({ data = [], height = 240 }) {
  const uid = useId().replace(/:/g, '');
  const gradientId = `consistency-grad-${uid}`;
  const { isDark, palette } = useTheme();

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-48 flex items-center justify-center text-xs text-dark-muted">
        No task activity recorded for this period yet.
      </div>
    );
  }

  const chartData = data.map((item, idx) => {
    const day = item.dayOfWeek || `Day ${idx + 1}`;
    const dateFormatted = item.date ? formatShortDate(item.date) : '';
    const fullDate = item.date ? formatDate(item.date) : '';

    return {
      index: idx,
      name: day,
      date: item.date,
      dateFormatted,
      fullDate,
      consistency: item.consistencyPercentage != null ? item.consistencyPercentage : 0,
      due: item.tasksDue || 0,
      completed: item.tasksCompleted || 0,
    };
  });

  const tickInterval = chartData.length > 10 ? Math.max(1, Math.floor(chartData.length / 7)) : 0;
  const primaryDayFill = isDark ? '#F7F5FC' : '#161224';
  const dotStrokeBg = isDark ? '#0F0A1E' : '#FFFFFF';

  const renderCustomAxisTick = ({ x, y, payload }) => {
    const item = chartData[payload.index] || chartData.find((d) => d.name === payload.value);
    const day = item?.name || payload.value;
    const dateStr = item?.dateFormatted || '';

    return (
      <g transform={`translate(${x},${y})`}>
        <text x={0} y={0} dy={9} textAnchor="middle" fill={primaryDayFill} fontSize={11} fontWeight={600}>
          {day}
        </text>
        {dateStr && (
          <text x={0} y={0} dy={22} textAnchor="middle" fill={palette.axis} fontSize={10} fontWeight={500}>
            {dateStr}
          </text>
        )}
      </g>
    );
  };

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -22, bottom: 20 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.accent} stopOpacity={0.28} />
              <stop offset="95%" stopColor={palette.accent} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} vertical={false} />
          <XAxis
            dataKey="name"
            tick={renderCustomAxisTick}
            tickLine={false}
            axisLine={false}
            interval={tickInterval}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            stroke={palette.axis}
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `${val}%`}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const p = payload[0].payload;
                return (
                  <div className="bg-dark-elevated border border-dark-border p-3 rounded-xl shadow-elevated text-xs space-y-1.5 min-w-[165px]">
                    <div>
                      {p.fullDate && (
                        <span className="text-[10px] text-dark-muted font-semibold block uppercase tracking-wider">
                          {p.fullDate}
                        </span>
                      )}
                      <div className="font-display font-bold text-dark-text text-sm flex items-center justify-between gap-3 mt-0.5">
                        <span>{p.name}</span>
                        <span className="text-lime tabular-nums">{p.consistency}%</span>
                      </div>
                    </div>
                    <div className="text-[11px] text-dark-muted space-y-0.5 pt-1.5 border-t border-dark-border tabular-nums">
                      <p className="flex justify-between">
                        <span>Tasks Due:</span>
                        <span className="text-dark-text font-semibold">{p.due}</span>
                      </p>
                      <p className="flex justify-between">
                        <span>Completed:</span>
                        <span className="text-lime font-bold">{p.completed}</span>
                      </p>
                    </div>
                  </div>
                );
              }
              return null;
            }}
          />
          <Area
            type="monotone"
            dataKey="consistency"
            stroke={palette.accent}
            strokeWidth={2.5}
            fill={`url(#${gradientId})`}
            activeDot={{ r: 5, fill: palette.accent, stroke: dotStrokeBg, strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
