/**
 * Core data types for Helse + Liv dashboard
 * These interfaces define the structure of health metrics data
 */

export interface SleepMetrics {
  timeInBed: number       // Minutes in bed
  totalSleep: number      // Minutes of actual sleep
  deepSleep: number       // Minutes of deep sleep
  remSleep: number        // Minutes of REM sleep
  lightSleep: number      // Minutes of light sleep
  awakenings: number      // Number of times woken up
  score: number           // Sleep score 0-100
}

export interface Workout {
  id: string
  type: 'running' | 'cycling' | 'strength' | 'yoga' | 'swimming' | 'walking' | 'other'
  durationMin: number
  avgHr?: number
  calories?: number
  distance?: number       // km
}

export interface DailyMetrics {
  date: string            // ISO date string (YYYY-MM-DD)
  sleep: SleepMetrics
  hrv: number             // Heart Rate Variability in ms
  restingHr: number       // Resting heart rate in bpm
  steps: number
  activeMinutes: number
  workouts: Workout[]
}

export interface CalendarEvent {
  id: string
  title: string
  start: string           // ISO datetime
  end: string             // ISO datetime
  location?: string
  type?: 'work' | 'personal' | 'health' | 'other'
}

export interface JournalEntry {
  id: string
  dateTime: string        // ISO datetime
  text: string
  tags: string[]          // e.g., ['alkohol', 'stress', 'sen mat', 'reise', 'trening']
  mood?: 1 | 2 | 3 | 4 | 5  // 1=bad, 5=great
}

// Status engine types
export type StatusLevel = 'green' | 'yellow' | 'red'

export interface StatusResult {
  level: StatusLevel
  message: string
  insights: string[]
}

export type TrendDirection = 'rising' | 'stable' | 'falling'

export interface BaselineData {
  hrv: number
  restingHr: number
  sleepDuration: number   // minutes
  steps: number
  activeMinutes: number
}

// Card configuration for dashboard customization
export interface CardConfig {
  id: string
  title: string
  enabled: boolean
  order: number
}

export type CardId = 'sleep' | 'hrv' | 'restingHr' | 'activity' | 'calendar' | 'log'

export interface FavoriteMetric {
  id: string
  label: string
  value: string
  unit?: string
  trend?: TrendDirection
}

// Settings stored in localStorage
export interface UserSettings {
  cardOrder: CardId[]
  disabledCards: CardId[]
  favoriteMetrics: string[]  // max 3 metric IDs
  theme: 'light' | 'dark'
  lastSyncTime: string
}

// Available tags for journal entries
export const AVAILABLE_TAGS = [
  'alcohol',
  'stress',
  'late meal',
  'travel',
  'poor sleep',
  'good workout',
  'sick',
  'medication',
  'caffeine',
  'meditation',
] as const

export type JournalTag = typeof AVAILABLE_TAGS[number]
