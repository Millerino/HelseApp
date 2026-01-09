'use client'

import Link from 'next/link'
import { Activity, ChevronRight } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Sparkline } from '@/components/charts/sparkline'
import { EditMetricDialog } from '@/components/ui/edit-metric-dialog'
import { useHealthData } from '@/providers/health-data-provider'
import { trendDirection, deviationFromBaseline, formatPercent, getTrendIndicator } from '@/lib/calculations'
import { cn } from '@/lib/utils'

export function RestingHRCard() {
  const { todayMetrics, metrics, baseline, updateTodayMetric } = useHealthData()

  if (!todayMetrics) return null

  const last14 = metrics.slice(-14)
  const sparklineData = last14.map(m => ({ value: m.restingHr, date: m.date }))
  const deviation = deviationFromBaseline(todayMetrics.restingHr, baseline.restingHr)
  const trend = trendDirection(last14.map(m => m.restingHr), 5)
  const trendIndicator = getTrendIndicator(trend)

  // For resting HR, lower is generally better, so we invert the colors
  const getDeviationColor = () => {
    if (deviation.classification === 'high') return 'text-accent-red'
    if (deviation.classification === 'low') return 'text-accent-green'
    return 'text-foreground-muted'
  }

  return (
    <Link href="/recovery">
      <Card className="group cursor-pointer transition-all hover:shadow-card-hover">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-foreground-subtle" />
              <CardTitle>Resting HR</CardTitle>
              <EditMetricDialog
                title="Resting HR"
                value={todayMetrics.restingHr}
                unit="bpm"
                onSave={(v) => updateTodayMetric('restingHr', v)}
                min={30}
                max={120}
                description="Resting heart rate in beats per minute"
              />
            </div>
            <ChevronRight className="h-4 w-4 text-foreground-subtle" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-metric text-foreground">
                {todayMetrics.restingHr}
                <span className="text-secondary text-foreground-muted ml-1">bpm</span>
              </p>
              <p className="text-small text-foreground-subtle mt-0.5">
                Baseline: {Math.round(baseline.restingHr)} bpm
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1">
                <span className={cn('text-secondary font-medium', trendIndicator.color)}>
                  {trendIndicator.icon}
                </span>
                <span className="text-small text-foreground-subtle">
                  {trend} 5 days
                </span>
              </div>
              <span className={cn('text-secondary font-medium', getDeviationColor())}>
                {formatPercent(deviation.percent)}
              </span>
            </div>
          </div>

          <Sparkline
            data={sparklineData}
            baseline={baseline.restingHr}
            height={48}
            color="default"
            showTooltip
            formatValue={(v) => `${v} bpm`}
          />
        </CardContent>
      </Card>
    </Link>
  )
}
