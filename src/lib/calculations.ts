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
  if (series.length < 2) return 'stabil'

  const recent = series.slice(-lastN)
  if (recent.length < 2) return 'stabil'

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
  if (normalizedSlope > 2) return 'stigende'
  if (normalizedSlope < -2) return 'fallende'
  return 'stabil'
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
    insights.push('HRV er betydelig lavere enn baseline. Kroppen din kan trenge mer hvile.')
  } else if (hrvDev.percent < -10) {
    yellowCount++
    insights.push('HRV er litt lavere enn vanlig. Vurder stressnivå og søvnkvalitet.')
  } else if (hrvDev.percent > 10) {
    insights.push('HRV er høyere enn baseline - et godt tegn på restitusjon.')
  }

  // Check resting HR (higher is concerning)
  const hrDev = deviationFromBaseline(metricsToday.restingHr, baseline.restingHr)
  if (hrDev.percent > 15) {
    redCount++
    insights.push('Hvilepuls er merkbart høyere. Sjekk om du er utslitt eller under været.')
  } else if (hrDev.percent > 10) {
    yellowCount++
    insights.push('Hvilepuls er noe høyere enn normalt.')
  }

  // Check sleep duration
  const sleepDev = deviationFromBaseline(metricsToday.sleep.totalSleep, baseline.sleepDuration)
  if (sleepDev.percent < -20) {
    redCount++
    insights.push('Du sov betydelig mindre enn vanlig. Prøv å ta igjen søvn.')
  } else if (sleepDev.percent < -10) {
    yellowCount++
    insights.push('Søvnlengden var kortere enn ditt snitt.')
  }

  // Check sleep score
  if (metricsToday.sleep.score < 60) {
    yellowCount++
    insights.push('Søvnkvaliteten var under gjennomsnittet i natt.')
  }

  // Determine status level
  let level: 'green' | 'yellow' | 'red'
  let message: string

  if (redCount >= 1 || yellowCount >= 3) {
    level = 'red'
    message = 'Flere indikatorer peker ned. Vurder en roligere dag med fokus på restitusjon.'
  } else if (yellowCount >= 1) {
    level = 'yellow'
    message = 'Noen verdier er litt utenfor normalen. Hold et øye med hvordan du føler deg.'
  } else {
    level = 'green'
    message = 'Alt ser stabilt ut. Kroppen din ser ut til å restituere godt.'
    if (insights.length === 0) {
      insights.push('Alle målinger er innenfor ditt normale område.')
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
    case 'stigende':
      return { icon: '↑', color: 'text-accent-green' }
    case 'fallende':
      return { icon: '↓', color: 'text-accent-red' }
    default:
      return { icon: '→', color: 'text-foreground-muted' }
  }
}
