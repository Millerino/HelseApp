'use client'

import { ArrowLeft, Moon, Info } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AreaChartComponent } from '@/components/charts/area-chart'
import { SleepStagesChart } from '@/components/charts/sleep-stages-chart'
import { useHealthData } from '@/providers/health-data-provider'
import { formatDuration, formatNumber } from '@/lib/utils'
import { movingAverage, trendDirection, deviationFromBaseline } from '@/lib/calculations'

export default function SleepPage() {
  const { todayMetrics, metrics, baseline, journalEntries } = useHealthData()

  if (!todayMetrics) return null

  const last30 = metrics.slice(-30)
  const last14 = metrics.slice(-14)

  // Prepare chart data
  const sleepDurationData = last30.map(m => ({
    date: m.date,
    value: m.sleep.totalSleep,
  }))

  const sleepScoreData = last30.map(m => ({
    date: m.date,
    value: m.sleep.score,
  }))

  // Calculate insights
  const avgSleep = movingAverage(last14.map(m => m.sleep.totalSleep))
  const avgDeepSleep = movingAverage(last14.map(m => m.sleep.deepSleep))
  const avgRem = movingAverage(last14.map(m => m.sleep.remSleep))
  const sleepTrend = trendDirection(last14.map(m => m.sleep.totalSleep), 7)
  const deviation = deviationFromBaseline(todayMetrics.sleep.totalSleep, baseline.sleepDuration)

  // Find correlations with journal tags
  const tagCorrelations = analyzeTagCorrelations(metrics, journalEntries)

  // Generate insights
  const insights = generateSleepInsights(todayMetrics, baseline, sleepTrend, avgDeepSleep, avgRem)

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
          <Moon className="h-5 w-5 text-foreground-subtle" />
          <h1 className="text-page-header">Søvn</h1>
        </div>
      </div>

      {/* Today's summary */}
      <Card>
        <CardContent className="pt-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-small text-foreground-subtle">Total søvn</p>
              <p className="text-metric text-foreground">
                {formatDuration(todayMetrics.sleep.totalSleep)}
              </p>
            </div>
            <div>
              <p className="text-small text-foreground-subtle">Søvnscore</p>
              <p className="text-metric text-foreground">{todayMetrics.sleep.score}</p>
            </div>
            <div>
              <p className="text-small text-foreground-subtle">Tid i seng</p>
              <p className="text-metric text-foreground">
                {formatDuration(todayMetrics.sleep.timeInBed)}
              </p>
            </div>
            <div>
              <p className="text-small text-foreground-subtle">Oppvåkninger</p>
              <p className="text-metric text-foreground">{todayMetrics.sleep.awakenings}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-border">
            <div>
              <p className="text-small text-foreground-subtle">Dyp søvn</p>
              <p className="text-secondary font-medium">
                {formatDuration(todayMetrics.sleep.deepSleep)}
              </p>
              <p className="text-small text-foreground-subtle">
                {Math.round((todayMetrics.sleep.deepSleep / todayMetrics.sleep.totalSleep) * 100)}%
              </p>
            </div>
            <div>
              <p className="text-small text-foreground-subtle">REM</p>
              <p className="text-secondary font-medium">
                {formatDuration(todayMetrics.sleep.remSleep)}
              </p>
              <p className="text-small text-foreground-subtle">
                {Math.round((todayMetrics.sleep.remSleep / todayMetrics.sleep.totalSleep) * 100)}%
              </p>
            </div>
            <div>
              <p className="text-small text-foreground-subtle">Lett søvn</p>
              <p className="text-secondary font-medium">
                {formatDuration(todayMetrics.sleep.lightSleep)}
              </p>
              <p className="text-small text-foreground-subtle">
                {Math.round((todayMetrics.sleep.lightSleep / todayMetrics.sleep.totalSleep) * 100)}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <Tabs defaultValue="duration" className="w-full">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="duration">Varighet</TabsTrigger>
          <TabsTrigger value="stages">Søvnfaser</TabsTrigger>
          <TabsTrigger value="score">Score</TabsTrigger>
        </TabsList>

        <TabsContent value="duration">
          <Card>
            <CardHeader>
              <CardTitle>Søvnvarighet (30 dager)</CardTitle>
            </CardHeader>
            <CardContent>
              <AreaChartComponent
                data={sleepDurationData}
                baseline={baseline.sleepDuration}
                height={250}
                color="#3B82F6"
                formatValue={(v) => formatDuration(v)}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stages">
          <Card>
            <CardHeader>
              <CardTitle>Søvnfaser (30 dager)</CardTitle>
            </CardHeader>
            <CardContent>
              <SleepStagesChart data={last30} height={250} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="score">
          <Card>
            <CardHeader>
              <CardTitle>Søvnscore (30 dager)</CardTitle>
            </CardHeader>
            <CardContent>
              <AreaChartComponent
                data={sleepScoreData}
                height={250}
                color="#22C55E"
                formatValue={(v) => `${v}`}
                yDomain={[0, 100]}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Insights */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-foreground-subtle" />
            <CardTitle>Innsikt</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {insights.map((insight, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-blue mt-2 shrink-0" />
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
            <CardTitle>Mulige sammenhenger</CardTitle>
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
              Basert på dine loggnotater de siste 30 dagene. Dette er observasjoner, ikke medisinske råd.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function generateSleepInsights(
  today: any,
  baseline: any,
  trend: string,
  avgDeep: number,
  avgRem: number
): string[] {
  const insights: string[] = []

  // Duration insight
  const durationDiff = today.sleep.totalSleep - baseline.sleepDuration
  if (Math.abs(durationDiff) > 30) {
    const direction = durationDiff > 0 ? 'mer' : 'mindre'
    insights.push(
      `Du sov ${formatDuration(Math.abs(durationDiff))} ${direction} enn ditt 14-dagers snitt.`
    )
  }

  // Deep sleep insight
  const deepPercent = (today.sleep.deepSleep / today.sleep.totalSleep) * 100
  if (deepPercent < 15) {
    insights.push(
      'Dyp søvn var under 15% av total søvn. Dette stadiet er viktig for fysisk restitusjon.'
    )
  } else if (deepPercent > 20) {
    insights.push(
      'God andel dyp søvn i natt, noe som støtter fysisk restitusjon og immunforsvar.'
    )
  }

  // REM insight
  const remPercent = (today.sleep.remSleep / today.sleep.totalSleep) * 100
  if (remPercent > 20) {
    insights.push(
      'Solid REM-søvn i natt. REM-fasen er knyttet til hukommelse og emosjonell regulering.'
    )
  }

  // Awakenings insight
  if (today.sleep.awakenings > 3) {
    insights.push(
      `${today.sleep.awakenings} oppvåkninger kan påvirke søvnkvaliteten. Vurder sovemiljø og rutiner.`
    )
  }

  // Trend insight
  if (trend === 'fallende') {
    insights.push(
      'Søvnvarigheten har vært fallende de siste dagene. Prøv å prioritere hvile.'
    )
  } else if (trend === 'stigende') {
    insights.push(
      'Positiv trend: Søvnvarigheten har økt de siste dagene.'
    )
  }

  // Always have at least one insight
  if (insights.length === 0) {
    insights.push('Søvnen din ser ut til å være stabil og innenfor normalen.')
  }

  return insights.slice(0, 5)
}

function analyzeTagCorrelations(metrics: any[], entries: any[]): { tag: string; description: string }[] {
  const correlations: { tag: string; description: string }[] = []

  // Simple mock correlation analysis
  const alcoholEntries = entries.filter(e => e.tags.includes('alkohol'))
  if (alcoholEntries.length > 0) {
    correlations.push({
      tag: 'alkohol',
      description: 'Kan påvirke søvnkvalitet og REM-søvn',
    })
  }

  const stressEntries = entries.filter(e => e.tags.includes('stress'))
  if (stressEntries.length > 0) {
    correlations.push({
      tag: 'stress',
      description: 'Korrelerer med flere oppvåkninger',
    })
  }

  const lateFoodEntries = entries.filter(e => e.tags.includes('sen mat'))
  if (lateFoodEntries.length > 0) {
    correlations.push({
      tag: 'sen mat',
      description: 'Kan påvirke innsovning og søvnkvalitet',
    })
  }

  return correlations
}
