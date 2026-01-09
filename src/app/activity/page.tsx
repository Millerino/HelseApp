'use client'

import { ArrowLeft, Footprints, Info, Flame, Timer, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AreaChartComponent } from '@/components/charts/area-chart'
import { useHealthData } from '@/providers/health-data-provider'
import { formatNumber, formatDuration } from '@/lib/utils'
import { movingAverage, trendDirection } from '@/lib/calculations'

const workoutTypeLabels: Record<string, string> = {
  running: 'Running',
  cycling: 'Cycling',
  strength: 'Strength',
  yoga: 'Yoga',
  swimming: 'Swimming',
  walking: 'Walking',
  other: 'Other',
}

export default function ActivityPage() {
  const { todayMetrics, metrics, baseline } = useHealthData()

  if (!todayMetrics) return null

  const last30 = metrics.slice(-30)
  const last14 = metrics.slice(-14)
  const last7 = metrics.slice(-7)

  // Prepare chart data
  const stepsData = last30.map(m => ({
    date: m.date,
    value: m.steps,
  }))

  const activeMinData = last30.map(m => ({
    date: m.date,
    value: m.activeMinutes,
  }))

  // Calculate stats
  const avgSteps = movingAverage(last14.map(m => m.steps))
  const avgActiveMin = movingAverage(last14.map(m => m.activeMinutes))
  const stepsTrend = trendDirection(last14.map(m => m.steps), 7)

  // Weekly totals
  const weeklySteps = last7.reduce((sum, m) => sum + m.steps, 0)
  const weeklyActiveMin = last7.reduce((sum, m) => sum + m.activeMinutes, 0)
  const weeklyWorkouts = last7.reduce((sum, m) => sum + m.workouts.length, 0)

  // Get workouts from last 7 days
  const recentWorkouts = last7.flatMap(m =>
    m.workouts.map(w => ({ ...w, date: m.date }))
  ).slice(-5)

  // Generate insights
  const insights = generateActivityInsights(todayMetrics, avgSteps, avgActiveMin, stepsTrend)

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
          <Footprints className="h-5 w-5 text-foreground-subtle" />
          <h1 className="text-page-header">Activity</h1>
        </div>
      </div>

      {/* Today's summary */}
      <Card>
        <CardContent className="pt-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-small text-foreground-subtle">Steps today</p>
              <p className="text-metric text-foreground">
                {formatNumber(todayMetrics.steps)}
              </p>
            </div>
            <div>
              <p className="text-small text-foreground-subtle">Active min</p>
              <p className="text-metric text-foreground">{todayMetrics.activeMinutes}</p>
            </div>
            <div>
              <p className="text-small text-foreground-subtle">Workouts</p>
              <p className="text-metric text-foreground">{todayMetrics.workouts.length}</p>
            </div>
            <div>
              <p className="text-small text-foreground-subtle">Calories</p>
              <p className="text-metric text-foreground">
                {formatNumber(
                  todayMetrics.workouts.reduce((sum, w) => sum + (w.calories ?? 0), 0) +
                  Math.round(todayMetrics.steps * 0.04)
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly summary */}
      <Card>
        <CardHeader>
          <CardTitle>This week</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 rounded-card bg-background-muted">
              <Footprints className="h-5 w-5 mx-auto mb-1 text-accent-yellow" />
              <p className="text-lg font-semibold">{formatNumber(weeklySteps)}</p>
              <p className="text-small text-foreground-subtle">steps</p>
            </div>
            <div className="p-3 rounded-card bg-background-muted">
              <Timer className="h-5 w-5 mx-auto mb-1 text-accent-blue" />
              <p className="text-lg font-semibold">{weeklyActiveMin}</p>
              <p className="text-small text-foreground-subtle">active min</p>
            </div>
            <div className="p-3 rounded-card bg-background-muted">
              <Flame className="h-5 w-5 mx-auto mb-1 text-accent-red" />
              <p className="text-lg font-semibold">{weeklyWorkouts}</p>
              <p className="text-small text-foreground-subtle">workouts</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <Tabs defaultValue="steps" className="w-full">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="steps">Steps</TabsTrigger>
          <TabsTrigger value="active">Active minutes</TabsTrigger>
        </TabsList>

        <TabsContent value="steps">
          <Card>
            <CardHeader>
              <CardTitle>Steps (30 days)</CardTitle>
            </CardHeader>
            <CardContent>
              <AreaChartComponent
                data={stepsData}
                baseline={baseline.steps}
                height={250}
                color="#EAB308"
                formatValue={(v) => formatNumber(v)}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="active">
          <Card>
            <CardHeader>
              <CardTitle>Active minutes (30 days)</CardTitle>
            </CardHeader>
            <CardContent>
              <AreaChartComponent
                data={activeMinData}
                baseline={baseline.activeMinutes}
                height={250}
                color="#3B82F6"
                formatValue={(v) => `${v} min`}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Recent workouts */}
      {recentWorkouts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent workouts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentWorkouts.map((workout, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-button bg-accent-yellowMuted flex items-center justify-center">
                      <Flame className="h-5 w-5 text-accent-yellow" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {workoutTypeLabels[workout.type] ?? workout.type}
                      </p>
                      <p className="text-small text-foreground-subtle">
                        {formatDuration(workout.durationMin)}
                        {workout.distance && ` • ${workout.distance.toFixed(1)} km`}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {workout.avgHr && (
                      <p className="text-sm font-medium">{workout.avgHr} bpm</p>
                    )}
                    {workout.calories && (
                      <p className="text-small text-foreground-subtle">
                        {workout.calories} kcal
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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
                <span className="w-1.5 h-1.5 rounded-full bg-accent-yellow mt-2 shrink-0" />
                <p className="text-secondary text-foreground-muted">{insight}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}

function generateActivityInsights(
  today: any,
  avgSteps: number,
  avgActiveMin: number,
  trend: string
): string[] {
  const insights: string[] = []

  // Steps comparison
  const stepsDiff = today.steps - avgSteps
  if (stepsDiff > 2000) {
    insights.push(
      `You've walked ${formatNumber(Math.round(stepsDiff))} more steps than your average today.`
    )
  } else if (stepsDiff < -2000) {
    insights.push(
      `You're ${formatNumber(Math.round(Math.abs(stepsDiff)))} steps below average. A short walk could help!`
    )
  }

  // Workout insights
  if (today.workouts.length > 0) {
    const totalWorkoutMin = today.workouts.reduce((sum: number, w: any) => sum + w.durationMin, 0)
    insights.push(
      `You've worked out for ${formatDuration(totalWorkoutMin)} today. Great job!`
    )
  }

  // Active minutes
  if (today.activeMinutes >= 30) {
    insights.push(
      'You\'ve reached the recommended daily activity level of 30 active minutes.'
    )
  } else {
    const remaining = 30 - today.activeMinutes
    insights.push(
      `${remaining} minutes remaining to reach recommended daily activity level.`
    )
  }

  // Trend
  if (trend === 'rising') {
    insights.push(
      'Positive trend: Your activity level has increased in recent days.'
    )
  } else if (trend === 'falling') {
    insights.push(
      'Activity level has decreased slightly. Try adding small movement breaks.'
    )
  }

  return insights.slice(0, 5)
}
