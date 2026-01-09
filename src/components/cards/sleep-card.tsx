'use client'

import Link from 'next/link'
import { Moon, ChevronRight } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Sparkline } from '@/components/charts/sparkline'
import { useHealthData } from '@/providers/health-data-provider'
import { formatDuration } from '@/lib/utils'
import { deviationFromBaseline, formatPercent } from '@/lib/calculations'
import { cn } from '@/lib/utils'

export function SleepCard() {
  const { todayMetrics, metrics, baseline } = useHealthData()

  if (!todayMetrics) return null

  const last14 = metrics.slice(-14)
  const sparklineData = last14.map(m => ({ value: m.sleep.totalSleep, date: m.date }))
  const deviation = deviationFromBaseline(todayMetrics.sleep.totalSleep, baseline.sleepDuration)

  return (
    <Link href="/sleep">
      <Card className="cursor-pointer transition-all hover:shadow-card-hover">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Moon className="h-4 w-4 text-foreground-subtle" />
              <CardTitle>Sleep</CardTitle>
            </div>
            <ChevronRight className="h-4 w-4 text-foreground-subtle" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="text-metric text-foreground">
                {formatDuration(todayMetrics.sleep.totalSleep)}
              </p>
              <p className="text-small text-foreground-subtle mt-0.5">
                Score: {todayMetrics.sleep.score}/100
              </p>
            </div>
            <div className="text-right">
              <span
                className={cn(
                  'text-secondary font-medium',
                  deviation.classification === 'low' && 'text-accent-yellow',
                  deviation.classification === 'high' && 'text-accent-green',
                  deviation.classification === 'normal' && 'text-foreground-muted'
                )}
              >
                {formatPercent(deviation.percent)} vs baseline
              </span>
            </div>
          </div>

          <Sparkline
            data={sparklineData}
            baseline={baseline.sleepDuration}
            height={48}
            color="blue"
            showTooltip
            formatValue={(v) => formatDuration(v)}
          />
        </CardContent>
      </Card>
    </Link>
  )
}
