'use client'

import Link from 'next/link'
import { Heart, ChevronRight } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Sparkline } from '@/components/charts/sparkline'
import { EditMetricDialog } from '@/components/ui/edit-metric-dialog'
import { useHealthData } from '@/providers/health-data-provider'
import { trendDirection, deviationFromBaseline, formatPercent, getTrendIndicator } from '@/lib/calculations'
import { cn } from '@/lib/utils'

export function HRVCard() {
  const { todayMetrics, metrics, baseline, updateTodayMetric } = useHealthData()

  if (!todayMetrics) return null

  const last14 = metrics.slice(-14)
  const sparklineData = last14.map(m => ({ value: m.hrv, date: m.date }))
  const deviation = deviationFromBaseline(todayMetrics.hrv, baseline.hrv)
  const trend = trendDirection(last14.map(m => m.hrv), 5)
  const trendIndicator = getTrendIndicator(trend)

  return (
    <Link href="/recovery">
      <Card className="group cursor-pointer transition-all hover:shadow-card-hover">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-foreground-subtle" />
              <CardTitle>HRV</CardTitle>
              <EditMetricDialog
                title="HRV"
                value={todayMetrics.hrv}
                unit="ms"
                onSave={(v) => updateTodayMetric('hrv', v)}
                min={10}
                max={200}
                description="Heart Rate Variability in milliseconds"
              />
            </div>
            <ChevronRight className="h-4 w-4 text-foreground-subtle" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-metric text-foreground">
                {todayMetrics.hrv}
                <span className="text-secondary text-foreground-muted ml-1">ms</span>
              </p>
              <p className="text-small text-foreground-subtle mt-0.5">
                Baseline: {Math.round(baseline.hrv)} ms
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
              <span
                className={cn(
                  'text-secondary font-medium',
                  deviation.classification === 'low' && 'text-accent-red',
                  deviation.classification === 'high' && 'text-accent-green',
                  deviation.classification === 'normal' && 'text-foreground-muted'
                )}
              >
                {formatPercent(deviation.percent)}
              </span>
            </div>
          </div>

          <Sparkline
            data={sparklineData}
            baseline={baseline.hrv}
            height={48}
            color="green"
            showTooltip
            formatValue={(v) => `${v} ms`}
          />
        </CardContent>
      </Card>
    </Link>
  )
}
