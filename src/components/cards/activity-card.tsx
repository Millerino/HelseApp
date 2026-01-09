'use client'

import Link from 'next/link'
import { Footprints, ChevronRight, Flame } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Sparkline } from '@/components/charts/sparkline'
import { EditMetricDialog } from '@/components/ui/edit-metric-dialog'
import { useHealthData } from '@/providers/health-data-provider'
import { formatNumber } from '@/lib/utils'
import { trendDirection, getTrendIndicator } from '@/lib/calculations'
import { cn } from '@/lib/utils'

export function ActivityCard() {
  const { todayMetrics, metrics, updateTodayMetric } = useHealthData()

  if (!todayMetrics) return null

  const last14 = metrics.slice(-14)
  const sparklineData = last14.map(m => ({ value: m.steps, date: m.date }))
  const trend = trendDirection(last14.map(m => m.steps), 5)
  const trendIndicator = getTrendIndicator(trend)

  const workoutCount = todayMetrics.workouts.length

  return (
    <Link href="/activity">
      <Card className="group cursor-pointer transition-all hover:shadow-card-hover">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Footprints className="h-4 w-4 text-foreground-subtle" />
              <CardTitle>Activity</CardTitle>
              <EditMetricDialog
                title="Steps"
                value={todayMetrics.steps}
                unit="steps"
                onSave={(v) => updateTodayMetric('steps', v)}
                min={0}
                max={100000}
                step={100}
                description="Daily step count"
              />
            </div>
            <ChevronRight className="h-4 w-4 text-foreground-subtle" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-metric text-foreground">
                {formatNumber(todayMetrics.steps)}
                <span className="text-secondary text-foreground-muted ml-1">steps</span>
              </p>
              <div className="flex items-center gap-3 mt-0.5">
                <p className="text-small text-foreground-subtle">
                  {todayMetrics.activeMinutes} active min
                </p>
                {workoutCount > 0 && (
                  <p className="text-small text-foreground-subtle flex items-center gap-1">
                    <Flame className="h-3 w-3 text-accent-yellow" />
                    {workoutCount} workout{workoutCount > 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className={cn('text-secondary font-medium', trendIndicator.color)}>
                {trendIndicator.icon}
              </span>
              <span className="text-small text-foreground-subtle">
                {trend}
              </span>
            </div>
          </div>

          <Sparkline
            data={sparklineData}
            height={48}
            color="yellow"
            showTooltip
            formatValue={(v) => formatNumber(v)}
          />
        </CardContent>
      </Card>
    </Link>
  )
}
