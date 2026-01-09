/**
 * Mock data generator for Helse + Liv dashboard
 * Generates realistic health metrics for testing
 */

import type { DailyMetrics, SleepMetrics, Workout, CalendarEvent, JournalEntry } from '@/types'
import { generateId, toISODateString } from '@/lib/utils'

// Seed for consistent pseudo-random generation
let seed = 12345

function seededRandom(): number {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}

function randomInRange(min: number, max: number): number {
  return Math.floor(seededRandom() * (max - min + 1)) + min
}

function randomFloat(min: number, max: number): number {
  return seededRandom() * (max - min) + min
}

/**
 * Generate sleep metrics with realistic variations
 */
function generateSleepMetrics(dayOfWeek: number, hasBadNight: boolean): SleepMetrics {
  // Weekend sleep tends to be longer
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
  const baseSleep = isWeekend ? 480 : 420 // 8h vs 7h

  const variation = hasBadNight ? -90 : randomInRange(-30, 30)
  const totalSleep = baseSleep + variation

  const timeInBed = totalSleep + randomInRange(20, 50)
  const deepSleep = Math.round(totalSleep * randomFloat(0.15, 0.25))
  const remSleep = Math.round(totalSleep * randomFloat(0.18, 0.25))
  const lightSleep = totalSleep - deepSleep - remSleep
  const awakenings = hasBadNight ? randomInRange(4, 8) : randomInRange(1, 3)

  // Score based on total sleep, deep sleep ratio, and awakenings
  const sleepRatio = totalSleep / 480 // 8 hours is optimal
  const deepRatio = deepSleep / totalSleep
  const baseScore = Math.min(100, sleepRatio * 70 + deepRatio * 200)
  const awakeningPenalty = awakenings * 3
  const score = Math.max(0, Math.min(100, Math.round(baseScore - awakeningPenalty)))

  return {
    timeInBed,
    totalSleep,
    deepSleep,
    remSleep,
    lightSleep,
    awakenings,
    score,
  }
}

/**
 * Generate workouts for a day (0-2 workouts)
 */
function generateWorkouts(dayOfWeek: number): Workout[] {
  const workouts: Workout[] = []

  // More likely to workout on certain days
  const workoutProbability = [0.3, 0.5, 0.4, 0.6, 0.4, 0.2, 0.4][dayOfWeek]

  if (seededRandom() < workoutProbability) {
    const types: Workout['type'][] = ['running', 'cycling', 'strength', 'yoga', 'walking']
    const type = types[randomInRange(0, types.length - 1)]

    const duration = type === 'yoga' ? randomInRange(30, 60) :
      type === 'strength' ? randomInRange(40, 70) :
        type === 'walking' ? randomInRange(30, 60) :
          randomInRange(30, 90)

    workouts.push({
      id: generateId(),
      type,
      durationMin: duration,
      avgHr: type === 'yoga' ? randomInRange(80, 100) :
        type === 'walking' ? randomInRange(90, 110) :
          randomInRange(120, 160),
      calories: Math.round(duration * randomFloat(6, 12)),
      distance: type === 'running' ? randomFloat(4, 12) :
        type === 'cycling' ? randomFloat(15, 40) :
          type === 'walking' ? randomFloat(2, 5) : undefined,
    })
  }

  return workouts
}

/**
 * Generate daily metrics for a date
 */
export function generateDailyMetrics(date: Date, prevHrv?: number, prevRestingHr?: number): DailyMetrics {
  const dayOfWeek = date.getDay()
  const hasBadNight = seededRandom() < 0.15 // 15% chance of bad night

  const sleep = generateSleepMetrics(dayOfWeek, hasBadNight)
  const workouts = generateWorkouts(dayOfWeek)

  // HRV: typically 20-80ms, with some day-to-day variation
  const baseHrv = prevHrv ?? randomInRange(45, 65)
  const hrvVariation = hasBadNight ? -15 : randomInRange(-8, 8)
  const hrv = Math.max(20, Math.min(100, baseHrv + hrvVariation))

  // Resting HR: typically 50-70 bpm
  const baseRestingHr = prevRestingHr ?? randomInRange(55, 65)
  const restingHrVariation = hasBadNight ? 5 : randomInRange(-3, 3)
  const restingHr = Math.max(45, Math.min(85, baseRestingHr + restingHrVariation))

  // Steps: depends on workouts and day
  const baseSteps = dayOfWeek === 0 ? 5000 : 7500 // Less on Sunday
  const workoutSteps = workouts.reduce((sum, w) => {
    if (w.type === 'running') return sum + (w.distance ?? 0) * 1200
    if (w.type === 'walking') return sum + (w.distance ?? 0) * 1300
    return sum + w.durationMin * 50
  }, 0)
  const steps = Math.round(baseSteps + workoutSteps + randomInRange(-2000, 3000))

  // Active minutes
  const activeFromWorkouts = workouts.reduce((sum, w) => sum + w.durationMin, 0)
  const activeMinutes = activeFromWorkouts + randomInRange(10, 40)

  return {
    date: toISODateString(date),
    sleep,
    hrv,
    restingHr,
    steps: Math.max(1000, steps),
    activeMinutes,
    workouts,
  }
}

/**
 * Generate 30 days of mock metrics
 */
export function generate30DaysMetrics(): DailyMetrics[] {
  const metrics: DailyMetrics[] = []
  const today = new Date()

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)

    const prev = metrics[metrics.length - 1]
    const dailyMetrics = generateDailyMetrics(date, prev?.hrv, prev?.restingHr)
    metrics.push(dailyMetrics)
  }

  return metrics
}

/**
 * Generate calendar events for today
 */
export function generateTodayCalendarEvents(): CalendarEvent[] {
  const today = new Date()
  const dateStr = toISODateString(today)

  return [
    {
      id: generateId(),
      title: 'Standup-møte',
      start: `${dateStr}T09:00:00`,
      end: `${dateStr}T09:15:00`,
      type: 'work',
    },
    {
      id: generateId(),
      title: 'Lunsj med Thomas',
      start: `${dateStr}T12:00:00`,
      end: `${dateStr}T13:00:00`,
      location: 'Kaffebrenneriet',
      type: 'personal',
    },
    {
      id: generateId(),
      title: 'Prosjektgjennomgang',
      start: `${dateStr}T14:00:00`,
      end: `${dateStr}T15:30:00`,
      type: 'work',
    },
    {
      id: generateId(),
      title: 'Trening',
      start: `${dateStr}T17:30:00`,
      end: `${dateStr}T18:30:00`,
      location: 'SATS Majorstuen',
      type: 'health',
    },
  ]
}

/**
 * Generate sample journal entries
 */
export function generateJournalEntries(): JournalEntry[] {
  const today = new Date()

  const entries: JournalEntry[] = []

  for (let i = 7; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)

    if (seededRandom() < 0.6) { // 60% of days have an entry
      const possibleEntries = [
        { text: 'Følte meg litt sliten i dag, tok det rolig.', tags: ['stress'], mood: 3 as const },
        { text: 'God løpetur langs Akerselva. Føler meg bra!', tags: ['god trening'], mood: 5 as const },
        { text: 'Dårlig søvn etter sen middag.', tags: ['sen mat', 'dårlig søvn'], mood: 2 as const },
        { text: 'Produktiv dag på jobb. Fikk trent også.', tags: ['god trening'], mood: 4 as const },
        { text: 'Vennemiddag med vin. Hyggelig kveld.', tags: ['alkohol'], mood: 4 as const },
        { text: 'Kjente meg litt rusten, trenger mer hvile.', tags: ['stress'], mood: 3 as const },
        { text: 'Mediterte 20 min. Rolig start på dagen.', tags: ['meditasjon'], mood: 4 as const },
        { text: 'Lang arbeidsdag. Mye koffein.', tags: ['koffein', 'stress'], mood: 2 as const },
      ]

      const entry = possibleEntries[randomInRange(0, possibleEntries.length - 1)]

      entries.push({
        id: generateId(),
        dateTime: new Date(date.setHours(20, 0, 0)).toISOString(),
        text: entry.text,
        tags: entry.tags,
        mood: entry.mood,
      })
    }
  }

  return entries
}

/**
 * Simulate fetching new sync data
 */
export function simulateNewSyncData(currentMetrics: DailyMetrics[]): DailyMetrics[] {
  // Add small random variations to today's data
  const updated = [...currentMetrics]
  const todayIndex = updated.length - 1

  if (todayIndex >= 0) {
    const today = updated[todayIndex]
    updated[todayIndex] = {
      ...today,
      steps: today.steps + randomInRange(100, 500),
      activeMinutes: today.activeMinutes + randomInRange(1, 10),
    }
  }

  return updated
}
