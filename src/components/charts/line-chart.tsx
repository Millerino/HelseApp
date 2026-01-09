'use client'

import {
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts'
import { formatDate } from '@/lib/utils'

interface DataPoint {
  date: string
  value: number
  [key: string]: string | number
}

interface LineChartProps {
  data: DataPoint[]
  dataKey?: string
  baseline?: number
  height?: number
  color?: string
  showGrid?: boolean
  formatValue?: (value: number) => string
  yDomain?: [number, number]
}

export function LineChartComponent({
  data,
  dataKey = 'value',
  baseline,
  height = 200,
  color = '#3B82F6',
  showGrid = true,
  formatValue = (v) => v.toString(),
  yDomain,
}: LineChartProps) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          {showGrid && (
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#E7E5E4"
              vertical={false}
            />
          )}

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
            domain={yDomain ?? ['auto', 'auto']}
            tickFormatter={formatValue}
          />

          {baseline !== undefined && (
            <ReferenceLine
              y={baseline}
              stroke="#78716C"
              strokeDasharray="5 5"
              strokeWidth={1}
              label={{
                value: 'Baseline',
                position: 'right',
                fontSize: 10,
                fill: '#78716C',
              }}
            />
          )}

          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="rounded-button bg-background-card border border-border px-3 py-2 shadow-md">
                    <p className="text-xs text-foreground-muted mb-1">
                      {formatDate(label)}
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {formatValue(payload[0].value as number)}
                    </p>
                  </div>
                )
              }
              return null
            }}
          />

          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: color, strokeWidth: 0 }}
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  )
}
