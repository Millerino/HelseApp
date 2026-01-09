import type { DailyMetrics, TrendDirection, StatusResult, BaselineData } from '@/types'

/**
 * Calculate moving average for a series of numbers
 * @param series Array of numbers
 * @param window Window size (default 14 days)
 */
export function movingAverage(series: number[], window: number = 14): number {
  if (series.length === 0) return 0
  const slice = series.slice(-window)
  return slice.reduce((a, b) => a + b, 0) / slice.length
}

/**
 * Calculate baseline from metrics array
 */
export function calculateBaseline(metrics: DailyMetrics[]): BaselineData {
  const last14 = metrics.slice(-14)

  return {
    hrv: movingAverage(last14.map(m => m.hrv)),
    restingHr: movingAverage(last14.map(m => m.restingHr)),
    sleepDuration: movingAverage(last14.map(m => m.sleep.totalSleep)),
    steps: movingAverage(last14.map(m => m.steps)),
    activeMinutes: movingAverage(last14.map(m => m.activeMinutes)),
  }
}

/**
 * Determine trend direction for the last N values
 */
export function trendDirection(series: number[], lastN: number = 5): TrendDirection {
  if (series.length < 2) return 'stable'

  const recent = series.slice(-lastN)
  if (recent.length < 2) return 'stable'

  // Calculate simple linear regression slope
  const n = recent.length
  const sumX = (n * (n - 1)) / 2
  const sumY = recent.reduce((a, b) => a + b, 0)
  const sumXY = recent.reduce((sum, y, x) => sum + x * y, 0)
  const sumX2 = recent.reduce((sum, _, x) => sum + x * x, 0)

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)

  // Normalize slope by average value to get percentage change
  const avg = sumY / n
  const normalizedSlope = avg !== 0 ? (slope / avg) * 100 : 0

  // Thresholds for determining trend
  if (normalizedSlope > 2) return 'rising'
  if (normalizedSlope < -2) return 'falling'
  return 'stable'
}

/**
 * Calculate deviation from baseline
 * @returns percentage deviation and classification
 */
export function deviationFromBaseline(
  value: number,
  baseline: number
): { percent: number; classification: 'normal' | 'low' | 'high' } {
  if (baseline === 0) return { percent: 0, classification: 'normal' }

  const percent = ((value - baseline) / baseline) * 100

  if (percent > 10) return { percent, classification: 'high' }
  if (percent < -10) return { percent, classification: 'low' }
  return { percent, classification: 'normal' }
}

/**
 * Status engine: Determines overall health status based on today's metrics
 * Returns a status level (green/yellow/red) and a descriptive message
 *
 * Rules:
 * - Green: All metrics within normal range (±10% of baseline)
 * - Yellow: 1-2 metrics showing deviation
 * - Red: 3+ metrics deviating or single severe deviation (>25%)
 */
export function statusEngine(
  metricsToday: DailyMetrics,
  baseline: BaselineData
): StatusResult {
  const insights: string[] = []
  let yellowCount = 0
  let redCount = 0

  // Check HRV (lower is concerning)
  const hrvDev = deviationFromBaseline(metricsToday.hrv, baseline.hrv)
  if (hrvDev.percent < -15) {
    redCount++
    insights.push('HRV is significantly lower than baseline. Your body may need more rest.')
  } else if (hrvDev.percent < -10) {
    yellowCount++
    insights.push('HRV is slightly lower than usual. Consider your stress levels and sleep quality.')
  } else if (hrvDev.percent > 10) {
    insights.push('HRV is higher than baseline - a good sign of recovery.')
  }

  // Check resting HR (higher is concerning)
  const hrDev = deviationFromBaseline(metricsToday.restingHr, baseline.restingHr)
  if (hrDev.percent > 15) {
    redCount++
    insights.push('Resting heart rate is noticeably higher. Check if you are exhausted or feeling unwell.')
  } else if (hrDev.percent > 10) {
    yellowCount++
    insights.push('Resting heart rate is somewhat higher than normal.')
  }

  // Check sleep duration
  const sleepDev = deviationFromBaseline(metricsToday.sleep.totalSleep, baseline.sleepDuration)
  if (sleepDev.percent < -20) {
    redCount++
    insights.push('You slept significantly less than usual. Try to catch up on sleep.')
  } else if (sleepDev.percent < -10) {
    yellowCount++
    insights.push('Sleep duration was shorter than your average.')
  }

  // Check sleep score
  if (metricsToday.sleep.score < 60) {
    yellowCount++
    insights.push('Sleep quality was below average last night.')
  }

  // Determine status level
  let level: 'green' | 'yellow' | 'red'
  let message: string

  if (redCount >= 1 || yellowCount >= 3) {
    level = 'red'
    message = 'Multiple indicators are trending down. Consider a lighter day focused on recovery.'
  } else if (yellowCount >= 1) {
    level = 'yellow'
    message = 'Some values are slightly outside normal range. Keep an eye on how you feel.'
  } else {
    level = 'green'
    message = 'Everything looks stable. Your body appears to be recovering well.'
    if (insights.length === 0) {
      insights.push('All measurements are within your normal range.')
    }
  }

  return { level, message, insights }
}

/**
 * Format percentage with sign
 */
export function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(0)}%`
}

/**
 * Get trend arrow/indicator based on direction
 */
export function getTrendIndicator(direction: TrendDirection): { icon: string; color: string } {
  switch (direction) {
    case 'rising':
      return { icon: '↑', color: 'text-accent-green' }
    case 'falling':
      return { icon: '↓', color: 'text-accent-red' }
    default:
      return { icon: '→', color: 'text-foreground-muted' }
  }
}
