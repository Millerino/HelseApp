/**
 * Core data types for Health + Life dashboard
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
  tags: string[]
  mood?: 1 | 2 | 3 | 4 | 5  // 1=bad, 5=great
}

// Day plan for rest/workout scheduling
export interface DayPlan {
  date: string            // ISO date string
  type: 'rest' | 'workout' | 'light'
  note?: string
}

// User profile and goals
export interface UserProfile {
  // Personal info
  name: string
  email?: string
  dateOfBirth?: string    // ISO date
  gender?: 'male' | 'female' | 'other' | 'prefer-not-to-say'
  height: number          // cm

  // Body goals
  currentWeight: number   // kg
  goalWeight: number      // kg
  currentCalories: number // daily intake
  goalCalories: number    // target daily intake

  // Activity preferences
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active'
  weeklyWorkoutGoal: number  // number of workouts per week
  dailyStepGoal: number

  // Goals and focus
  challenges: string[]    // year challenges/focus areas
  focusAreas: string[]    // what to focus on this year

  // Units preference
  units: 'metric' | 'imperial'
}

// Weight/calorie log entry
export interface WeightEntry {
  date: string
  weight: number          // kg
  calories?: number       // consumed that day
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

export type CardId = 'sleep' | 'hrv' | 'restingHr' | 'activity' | 'calendar' | 'log' | 'dayPlan' | 'mood'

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

// Workout type labels
export const WORKOUT_TYPES = [
  { value: 'running', label: 'Running' },
  { value: 'cycling', label: 'Cycling' },
  { value: 'strength', label: 'Strength' },
  { value: 'yoga', label: 'Yoga' },
  { value: 'swimming', label: 'Swimming' },
  { value: 'walking', label: 'Walking' },
  { value: 'other', label: 'Other' },
] as const
