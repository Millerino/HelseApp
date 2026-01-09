'use client'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { formatDate, formatDuration } from '@/lib/utils'
import type { DailyMetrics } from '@/types'

interface SleepStagesChartProps {
  data: DailyMetrics[]
  height?: number
}

export function SleepStagesChart({ data, height = 200 }: SleepStagesChartProps) {
  const chartData = data.map((d) => ({
    date: d.date,
    deep: Math.round(d.sleep.deepSleep / 60 * 10) / 10,
    rem: Math.round(d.sleep.remSleep / 60 * 10) / 10,
    light: Math.round(d.sleep.lightSleep / 60 * 10) / 10,
  }))

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />

          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#78716C' }}
            tickFormatter={(value) => formatDate(value)}
            interval="preserveStartEnd"
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#78716C' }}
            tickFormatter={(v) => `${v}t`}
          />

          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                const deep = payload.find(p => p.dataKey === 'deep')?.value as number
                const rem = payload.find(p => p.dataKey === 'rem')?.value as number
                const light = payload.find(p => p.dataKey === 'light')?.value as number

                return (
                  <div className="rounded-button bg-background-card border border-border px-3 py-2 shadow-md">
                    <p className="text-xs text-foreground-muted mb-2">
                      {formatDate(label)}
                    </p>
                    <div className="space-y-1 text-sm">
                      <p className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#6366F1]" />
                        <span className="text-foreground-muted">Dyp:</span>
                        <span className="font-medium">{formatDuration(Math.round(deep * 60))}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#8B5CF6]" />
                        <span className="text-foreground-muted">REM:</span>
                        <span className="font-medium">{formatDuration(Math.round(rem * 60))}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#C4B5FD]" />
                        <span className="text-foreground-muted">Lett:</span>
                        <span className="font-medium">{formatDuration(Math.round(light * 60))}</span>
                      </p>
                    </div>
                  </div>
                )
              }
              return null
            }}
          />

          <Legend
            content={() => (
              <div className="flex justify-center gap-4 mt-2 text-xs">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#6366F1]" />
                  Dyp
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#8B5CF6]" />
                  REM
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#C4B5FD]" />
                  Lett
                </span>
              </div>
            )}
          />

          <Bar dataKey="deep" stackId="a" fill="#6366F1" radius={[0, 0, 0, 0]} />
          <Bar dataKey="rem" stackId="a" fill="#8B5CF6" radius={[0, 0, 0, 0]} />
          <Bar dataKey="light" stackId="a" fill="#C4B5FD" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
