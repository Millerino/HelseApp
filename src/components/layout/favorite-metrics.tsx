'use client'

import { useHealthData } from '@/providers/health-data-provider'
import { useSettingsStore, AVAILABLE_FAVORITE_METRICS } from '@/store/settings-store'
import { formatDuration, formatNumber } from '@/lib/utils'
import { trendDirection, getTrendIndicator } from '@/lib/calculations'
import { cn } from '@/lib/utils'

export function FavoriteMetrics() {
  const { todayMetrics, metrics } = useHealthData()
  const { favoriteMetrics } = useSettingsStore()

  if (!todayMetrics || favoriteMetrics.length === 0) return null

  const getMetricValue = (id: string): { value: string; trend?: string } => {
    const last5 = metrics.slice(-5)

    switch (id) {
      case 'hrv':
        const hrvTrend = trendDirection(last5.map(m => m.hrv))
        return {
          value: `${todayMetrics.hrv} ms`,
          trend: hrvTrend,
        }
      case 'restingHr':
        const hrTrend = trendDirection(last5.map(m => m.restingHr))
        return {
          value: `${todayMetrics.restingHr} bpm`,
          trend: hrTrend,
        }
      case 'sleep':
        return {
          value: formatDuration(todayMetrics.sleep.totalSleep),
        }
      case 'sleepScore':
        return {
          value: `${todayMetrics.sleep.score}`,
        }
      case 'steps':
        const stepsTrend = trendDirection(last5.map(m => m.steps))
        return {
          value: formatNumber(todayMetrics.steps),
          trend: stepsTrend,
        }
      case 'activeMinutes':
        return {
          value: `${todayMetrics.activeMinutes} min`,
        }
      case 'deepSleep':
        return {
          value: formatDuration(todayMetrics.sleep.deepSleep),
        }
      default:
        return { value: '-' }
    }
  }

  const getMetricLabel = (id: string): string => {
    return AVAILABLE_FAVORITE_METRICS.find(m => m.id === id)?.label ?? id
  }

  return (
    <div className="flex flex-wrap gap-2">
      {favoriteMetrics.map((metricId) => {
        const { value, trend } = getMetricValue(metricId)
        const trendIndicator = trend ? getTrendIndicator(trend as 'stigende' | 'stabil' | 'fallende') : null

        return (
          <div
            key={metricId}
            className="flex items-center gap-2 rounded-pill bg-background-card px-3 py-1.5 shadow-card"
          >
            <span className="text-xs text-foreground-muted">
              {getMetricLabel(metricId)}
            </span>
            <span className="text-sm font-medium text-foreground">
              {value}
            </span>
            {trendIndicator && (
              <span className={cn('text-xs', trendIndicator.color)}>
                {trendIndicator.icon}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
