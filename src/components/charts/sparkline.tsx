'use client'

import { ResponsiveContainer, AreaChart, Area, Tooltip, ReferenceLine } from 'recharts'
import { cn } from '@/lib/utils'

interface SparklineProps {
  data: { value: number; date?: string }[]
  baseline?: number
  height?: number
  color?: 'default' | 'green' | 'blue' | 'yellow'
  showTooltip?: boolean
  className?: string
  formatValue?: (value: number) => string
}

const colorMap = {
  default: {
    stroke: '#78716C',
    fill: '#78716C',
    gradient: ['#78716C', 'transparent'],
  },
  green: {
    stroke: '#22C55E',
    fill: '#22C55E',
    gradient: ['#22C55E', 'transparent'],
  },
  blue: {
    stroke: '#3B82F6',
    fill: '#3B82F6',
    gradient: ['#3B82F6', 'transparent'],
  },
  yellow: {
    stroke: '#EAB308',
    fill: '#EAB308',
    gradient: ['#EAB308', 'transparent'],
  },
}

export function Sparkline({
  data,
  baseline,
  height = 40,
  color = 'default',
  showTooltip = false,
  className,
  formatValue = (v) => v.toString(),
}: SparklineProps) {
  const colors = colorMap[color]
  const gradientId = `sparkline-gradient-${color}`

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colors.gradient[0]} stopOpacity={0.15} />
              <stop offset="100%" stopColor={colors.gradient[1]} stopOpacity={0} />
            </linearGradient>
          </defs>

          {baseline !== undefined && (
            <ReferenceLine
              y={baseline}
              stroke="#E7E5E4"
              strokeDasharray="3 3"
              strokeWidth={1}
            />
          )}

          <Area
            type="monotone"
            dataKey="value"
            stroke={colors.stroke}
            strokeWidth={1.5}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={showTooltip ? { r: 3, fill: colors.fill } : false}
          />

          {showTooltip && (
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const value = payload[0].value as number
                  return (
                    <div className="rounded-button bg-foreground px-2 py-1 text-xs text-background shadow-md">
                      {formatValue(value)}
                    </div>
                  )
                }
                return null
              }}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
