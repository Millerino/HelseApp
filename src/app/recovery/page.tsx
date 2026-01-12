'use client'

import { ArrowLeft, Heart, Info, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LineChartComponent } from '@/components/charts/line-chart'
import { InlineEdit } from '@/components/ui/inline-edit'
import { useHealthData } from '@/providers/health-data-provider'
import { movingAverage, trendDirection, deviationFromBaseline, formatPercent } from '@/lib/calculations'
import { cn } from '@/lib/utils'

export default function RecoveryPage() {
  const { todayMetrics, metrics, baseline, journalEntries, updateTodayMetric } = useHealthData()

  if (!todayMetrics) return null

  const last30 = metrics.slice(-30)
  const last14 = metrics.slice(-14)

  // Prepare chart data
  const hrvData = last30.map(m => ({
    date: m.date,
    value: m.hrv,
  }))

  const restingHrData = last30.map(m => ({
    date: m.date,
    value: m.restingHr,
  }))

  // Calculate trends and deviations
  const hrvTrend = trendDirection(last14.map(m => m.hrv), 5)
  const hrTrend = trendDirection(last14.map(m => m.restingHr), 5)
  const hrvDeviation = deviationFromBaseline(todayMetrics.hrv, baseline.hrv)
  const hrDeviation = deviationFromBaseline(todayMetrics.restingHr, baseline.restingHr)

  // Weekly averages for comparison
  const thisWeekHrv = movingAverage(last14.slice(-7).map(m => m.hrv), 7)
  const lastWeekHrv = movingAverage(last14.slice(0, 7).map(m => m.hrv), 7)

  // Generate insights
  const insights = generateRecoveryInsights(todayMetrics, baseline, hrvTrend, hrTrend)

  // Find correlations
  const tagCorrelations = analyzeRecoveryCorrelations(metrics, journalEntries)

  return (
    <div className="space-y-6 py-4 animate-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/">
          <Button variant="ghost" size="icon-sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-foreground-subtle" />
          <h1 className="text-page-header">Recovery</h1>
        </div>
      </div>

      {/* Today's summary - click values to edit */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="pt-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-small text-foreground-subtle mb-1">HRV</p>
                <InlineEdit
                  value={todayMetrics.hrv}
                  unit="ms"
                  onSave={(v) => updateTodayMetric('hrv', v as number)}
                  min={10}
                  max={200}
                />
              </div>
              <TrendBadge trend={hrvTrend} inverted={false} />
            </div>
            <div className="mt-3 pt-3 border-t border-border">
              <div className="flex items-center justify-between text-secondary">
                <span className="text-foreground-subtle">Baseline</span>
                <span className="font-medium">{Math.round(baseline.hrv)} ms</span>
              </div>
              <div className="flex items-center justify-between text-secondary mt-1">
                <span className="text-foreground-subtle">Deviation</span>
                <span
                  className={cn(
                    'font-medium',
                    hrvDeviation.classification === 'low' && 'text-accent-red',
                    hrvDeviation.classification === 'high' && 'text-accent-green',
                    hrvDeviation.classification === 'normal' && 'text-foreground-muted'
                  )}
                >
                  {formatPercent(hrvDeviation.percent)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-small text-foreground-subtle mb-1">Resting heart rate</p>
                <InlineEdit
                  value={todayMetrics.restingHr}
                  unit="bpm"
                  onSave={(v) => updateTodayMetric('restingHr', v as number)}
                  min={30}
                  max={120}
                />
              </div>
              <TrendBadge trend={hrTrend} inverted={true} />
            </div>
            <div className="mt-3 pt-3 border-t border-border">
              <div className="flex items-center justify-between text-secondary">
                <span className="text-foreground-subtle">Baseline</span>
                <span className="font-medium">{Math.round(baseline.restingHr)} bpm</span>
              </div>
              <div className="flex items-center justify-between text-secondary mt-1">
                <span className="text-foreground-subtle">Deviation</span>
                <span
                  className={cn(
                    'font-medium',
                    hrDeviation.classification === 'high' && 'text-accent-red',
                    hrDeviation.classification === 'low' && 'text-accent-green',
                    hrDeviation.classification === 'normal' && 'text-foreground-muted'
                  )}
                >
                  {formatPercent(hrDeviation.percent)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="hrv" className="w-full">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="hrv">HRV</TabsTrigger>
          <TabsTrigger value="resting-hr">Resting HR</TabsTrigger>
        </TabsList>

        <TabsContent value="hrv">
          <Card>
            <CardHeader>
              <CardTitle>HRV (30 dager)</CardTitle>
            </CardHeader>
            <CardContent>
              <LineChartComponent
                data={hrvData}
                baseline={baseline.hrv}
                height={250}
                color="#22C55E"
                formatValue={(v) => `${v} ms`}
              />
              <div className="flex items-center justify-center gap-6 mt-4 text-small">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-0.5 bg-[#22C55E]" />
                  HRV
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-3 h-0.5 bg-foreground-subtle border-dashed" style={{ borderStyle: 'dashed' }} />
                  Baseline
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resting-hr">
          <Card>
            <CardHeader>
              <CardTitle>Resting heart rate (30 days)</CardTitle>
            </CardHeader>
            <CardContent>
              <LineChartComponent
                data={restingHrData}
                baseline={baseline.restingHr}
                height={250}
                color="#EF4444"
                formatValue={(v) => `${v} bpm`}
              />
              <div className="flex items-center justify-center gap-6 mt-4 text-small">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-0.5 bg-[#EF4444]" />
                  Resting HR
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-3 h-0.5 bg-foreground-subtle" />
                  Baseline
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Week comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Week comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 rounded-card bg-background-muted">
              <p className="text-small text-foreground-subtle mb-1">This week</p>
              <p className="text-metric text-foreground">{Math.round(thisWeekHrv)}</p>
              <p className="text-small text-foreground-subtle">average HRV</p>
            </div>
            <div className="text-center p-4 rounded-card bg-background-muted">
              <p className="text-small text-foreground-subtle mb-1">Last week</p>
              <p className="text-metric text-foreground">{Math.round(lastWeekHrv)}</p>
              <p className="text-small text-foreground-subtle">average HRV</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-foreground-subtle" />
            <CardTitle>Insights</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {insights.map((insight, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-green mt-2 shrink-0" />
                <p className="text-secondary text-foreground-muted">{insight}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Correlations */}
      {tagCorrelations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Possible correlations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tagCorrelations.map((corr, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{corr.tag}</Badge>
                    <span className="text-secondary text-foreground-muted">
                      {corr.description}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-small text-foreground-subtle mt-4">
              Based on your journal entries. HRV can be affected by many factors.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function TrendBadge({ trend, inverted }: { trend: string; inverted: boolean }) {
  // For HR, lower is better (inverted)
  const getColor = () => {
    if (trend === 'rising') return inverted ? 'warning' : 'success'
    if (trend === 'falling') return inverted ? 'success' : 'warning'
    return 'secondary'
  }

  const getIcon = () => {
    if (trend === 'rising') return TrendingUp
    if (trend === 'falling') return TrendingDown
    return Minus
  }

  const Icon = getIcon()

  return (
    <Badge variant={getColor()} className="gap-1">
      <Icon className="h-3 w-3" />
      {trend}
    </Badge>
  )
}

function generateRecoveryInsights(
  today: any,
  baseline: any,
  hrvTrend: string,
  hrTrend: string
): string[] {
  const insights: string[] = []

  // HRV insights
  const hrvDiff = today.hrv - baseline.hrv
  if (hrvDiff > 5) {
    insights.push(
      `HRV is ${Math.round(hrvDiff)} ms above your baseline. This may indicate good recovery.`
    )
  } else if (hrvDiff < -5) {
    insights.push(
      `HRV is ${Math.round(Math.abs(hrvDiff))} ms below baseline. Consider taking it easier today.`
    )
  }

  // HR insights
  const hrDiff = today.restingHr - baseline.restingHr
  if (hrDiff > 3) {
    insights.push(
      `Resting heart rate is higher than usual. This may be due to stress, illness, or overtraining.`
    )
  } else if (hrDiff < -3) {
    insights.push(
      `Resting heart rate is lower than usual - a positive sign of good fitness and recovery.`
    )
  }

  // Trend insights
  if (hrvTrend === 'falling') {
    insights.push(
      'HRV has had a declining trend. Focus on sleep and stress management.'
    )
  }

  if (hrTrend === 'rising') {
    insights.push(
      'Resting heart rate has increased gradually. Ensure sufficient rest between workouts.'
    )
  }

  // General insight
  if (insights.length === 0) {
    insights.push('Your recovery indicators are stable and within normal range.')
  }

  insights.push(
    'HRV is best measured in the morning before getting up. Daily fluctuations are normal.'
  )

  return insights.slice(0, 5)
}

function analyzeRecoveryCorrelations(metrics: any[], entries: any[]): { tag: string; description: string }[] {
  const correlations: { tag: string; description: string }[] = []

  const alcoholEntries = entries.filter(e => e.tags.includes('alcohol'))
  if (alcoholEntries.length > 0) {
    correlations.push({
      tag: 'alcohol',
      description: 'May lower HRV for 1-3 days',
    })
  }

  const stressEntries = entries.filter(e => e.tags.includes('stress'))
  if (stressEntries.length > 0) {
    correlations.push({
      tag: 'stress',
      description: 'Correlates with lower HRV',
    })
  }

  const goodWorkoutEntries = entries.filter(e => e.tags.includes('good workout'))
  if (goodWorkoutEntries.length > 0) {
    correlations.push({
      tag: 'good workout',
      description: 'Hard training may temporarily lower HRV',
    })
  }

  return correlations
}
