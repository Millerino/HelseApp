'use client'

/**
 * Health Data Provider
 *
 * This provider abstracts the data source, making it easy to switch between:
 * - Mock data (current)
 * - Apple HealthKit
 * - Google Fit
 * - Other health APIs
 *
 * The interface remains the same regardless of the underlying data source.
 */

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import type { DailyMetrics, CalendarEvent, JournalEntry, BaselineData, Workout, DayPlan, UserProfile, WeightEntry } from '@/types'
import { mockMetrics, mockCalendarEvents, mockJournalEntries } from '@/data/mock-data'
import { calculateBaseline } from '@/lib/calculations'
import { simulateNewSyncData } from '@/data/mock-generator'
import { toISODateString, generateId } from '@/lib/utils'

interface HealthDataContextType {
  // Metrics data
  metrics: DailyMetrics[]
  todayMetrics: DailyMetrics | null
  baseline: BaselineData

  // Edit metrics
  updateTodayMetric: (field: 'hrv' | 'restingHr' | 'steps' | 'activeMinutes', value: number) => void
  updateTodaySleep: (updates: Partial<DailyMetrics['sleep']>) => void

  // Calendar data
  calendarEvents: CalendarEvent[]
  addCalendarEvent: (event: Omit<CalendarEvent, 'id'>) => void
  deleteCalendarEvent: (id: string) => void
  updateCalendarEvent: (id: string, updates: Partial<CalendarEvent>) => void

  // Workout data
  addWorkout: (workout: Omit<Workout, 'id'>) => void
  deleteWorkout: (id: string) => void
  updateWorkout: (id: string, updates: Partial<Workout>) => void

  // Journal data
  journalEntries: JournalEntry[]
  addJournalEntry: (entry: Omit<JournalEntry, 'id'>) => void
  deleteJournalEntry: (id: string) => void
  updateJournalEntry: (id: string, updates: Partial<JournalEntry>) => void

  // Day plans (rest/workout schedule)
  dayPlans: DayPlan[]
  setDayPlan: (plan: DayPlan) => void
  getDayPlan: (date: string) => DayPlan | undefined

  // User profile & goals
  profile: UserProfile
  updateProfile: (updates: Partial<UserProfile>) => void

  // Weight tracking
  weightEntries: WeightEntry[]
  addWeightEntry: (entry: WeightEntry) => void
  deleteWeightEntry: (date: string) => void

  // Sync status
  lastSyncTime: Date | null
  isSyncing: boolean
  syncData: () => Promise<void>

  // Data access helpers
  getMetricsForDays: (days: number) => DailyMetrics[]
  getMoodData: (days: number) => { date: string; mood: number }[]
}

const HealthDataContext = createContext<HealthDataContextType | null>(null)

// Default profile
const DEFAULT_PROFILE: UserProfile = {
  name: '',
  height: 175,
  currentWeight: 75,
  goalWeight: 72,
  currentCalories: 2200,
  goalCalories: 2000,
  activityLevel: 'moderate',
  weeklyWorkoutGoal: 4,
  dailyStepGoal: 10000,
  challenges: ['Run a half marathon', 'Meditate daily for 30 days'],
  focusAreas: ['Consistent sleep schedule', 'Strength training 3x/week'],
  units: 'metric',
}

// Generate default day plans
function generateDefaultDayPlans(): DayPlan[] {
  const plans: DayPlan[] = []
  const today = new Date()

  for (let i = -7; i <= 7; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() + i)
    const dayOfWeek = date.getDay()

    // Default: rest on Sunday, workout other days with light on Wednesday
    let type: DayPlan['type'] = 'workout'
    if (dayOfWeek === 0) type = 'rest'
    else if (dayOfWeek === 3) type = 'light'

    plans.push({
      date: toISODateString(date),
      type,
    })
  }

  return plans
}

// Generate mock weight entries
function generateMockWeightEntries(): WeightEntry[] {
  const entries: WeightEntry[] = []
  const today = new Date()
  let weight = 76.5

  for (let i = 30; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    weight = weight + (Math.random() - 0.55) * 0.5 // Slight downward trend
    weight = Math.max(72, Math.min(78, weight)) // Clamp

    entries.push({
      date: toISODateString(date),
      weight: Math.round(weight * 10) / 10,
      calories: Math.round(1800 + Math.random() * 600),
    })
  }

  return entries
}

export function HealthDataProvider({ children }: { children: React.ReactNode }) {
  const [metrics, setMetrics] = useState<DailyMetrics[]>(mockMetrics)
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(mockCalendarEvents)
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(mockJournalEntries)
  const [dayPlans, setDayPlans] = useState<DayPlan[]>(generateDefaultDayPlans)
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE)
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>(generateMockWeightEntries)
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(new Date())
  const [isSyncing, setIsSyncing] = useState(false)

  // Calculate today's metrics
  const today = toISODateString(new Date())
  const todayMetrics = metrics.find(m => m.date === today) ?? metrics[metrics.length - 1]

  // Calculate baseline from 14-day moving average
  const baseline = calculateBaseline(metrics)

  // Update today's metric
  const updateTodayMetric = useCallback((field: 'hrv' | 'restingHr' | 'steps' | 'activeMinutes', value: number) => {
    setMetrics(prev => prev.map(m => {
      if (m.date === today || m === prev[prev.length - 1]) {
        return { ...m, [field]: value }
      }
      return m
    }))
  }, [today])

  // Update today's sleep
  const updateTodaySleep = useCallback((updates: Partial<DailyMetrics['sleep']>) => {
    setMetrics(prev => prev.map(m => {
      if (m.date === today || m === prev[prev.length - 1]) {
        return { ...m, sleep: { ...m.sleep, ...updates } }
      }
      return m
    }))
  }, [today])

  // Calendar events
  const addCalendarEvent = useCallback((event: Omit<CalendarEvent, 'id'>) => {
    const newEvent: CalendarEvent = { ...event, id: generateId() }
    setCalendarEvents(prev => [...prev, newEvent].sort((a, b) => a.start.localeCompare(b.start)))
  }, [])

  const deleteCalendarEvent = useCallback((id: string) => {
    setCalendarEvents(prev => prev.filter(e => e.id !== id))
  }, [])

  const updateCalendarEvent = useCallback((id: string, updates: Partial<CalendarEvent>) => {
    setCalendarEvents(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e))
  }, [])

  // Workouts
  const addWorkout = useCallback((workout: Omit<Workout, 'id'>) => {
    const newWorkout: Workout = { ...workout, id: generateId() }
    setMetrics(prev => prev.map(m => {
      if (m.date === today || m === prev[prev.length - 1]) {
        return { ...m, workouts: [...m.workouts, newWorkout] }
      }
      return m
    }))
  }, [today])

  const deleteWorkout = useCallback((id: string) => {
    setMetrics(prev => prev.map(m => ({
      ...m,
      workouts: m.workouts.filter(w => w.id !== id)
    })))
  }, [])

  const updateWorkout = useCallback((id: string, updates: Partial<Workout>) => {
    setMetrics(prev => prev.map(m => ({
      ...m,
      workouts: m.workouts.map(w => w.id === id ? { ...w, ...updates } : w)
    })))
  }, [])

  // Journal entries
  const addJournalEntry = useCallback((entry: Omit<JournalEntry, 'id'>) => {
    const newEntry: JournalEntry = { ...entry, id: generateId() }
    setJournalEntries(prev => [newEntry, ...prev])
  }, [])

  const deleteJournalEntry = useCallback((id: string) => {
    setJournalEntries(prev => prev.filter(e => e.id !== id))
  }, [])

  const updateJournalEntry = useCallback((id: string, updates: Partial<JournalEntry>) => {
    setJournalEntries(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e))
  }, [])

  // Day plans
  const setDayPlan = useCallback((plan: DayPlan) => {
    setDayPlans(prev => {
      const existing = prev.findIndex(p => p.date === plan.date)
      if (existing >= 0) {
        const updated = [...prev]
        updated[existing] = plan
        return updated
      }
      return [...prev, plan].sort((a, b) => a.date.localeCompare(b.date))
    })
  }, [])

  const getDayPlan = useCallback((date: string) => {
    return dayPlans.find(p => p.date === date)
  }, [dayPlans])

  // Profile
  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }))
  }, [])

  // Weight entries
  const addWeightEntry = useCallback((entry: WeightEntry) => {
    setWeightEntries(prev => {
      const existing = prev.findIndex(e => e.date === entry.date)
      if (existing >= 0) {
        const updated = [...prev]
        updated[existing] = entry
        return updated
      }
      return [...prev, entry].sort((a, b) => a.date.localeCompare(b.date))
    })
  }, [])

  const deleteWeightEntry = useCallback((date: string) => {
    setWeightEntries(prev => prev.filter(e => e.date !== date))
  }, [])

  // Sync data
  const syncData = useCallback(async () => {
    setIsSyncing(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setMetrics(prev => simulateNewSyncData(prev))
    setLastSyncTime(new Date())
    setIsSyncing(false)
  }, [])

  // Get metrics for last N days
  const getMetricsForDays = useCallback((days: number) => {
    return metrics.slice(-days)
  }, [metrics])

  // Get mood data from journal entries
  const getMoodData = useCallback((days: number) => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - days)

    return journalEntries
      .filter(e => new Date(e.dateTime) >= cutoff && e.mood)
      .map(e => ({
        date: e.dateTime.split('T')[0],
        mood: e.mood!
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [journalEntries])

  const value: HealthDataContextType = {
    metrics,
    todayMetrics,
    baseline,
    updateTodayMetric,
    updateTodaySleep,
    calendarEvents,
    addCalendarEvent,
    deleteCalendarEvent,
    updateCalendarEvent,
    addWorkout,
    deleteWorkout,
    updateWorkout,
    journalEntries,
    addJournalEntry,
    deleteJournalEntry,
    updateJournalEntry,
    dayPlans,
    setDayPlan,
    getDayPlan,
    profile,
    updateProfile,
    weightEntries,
    addWeightEntry,
    deleteWeightEntry,
    lastSyncTime,
    isSyncing,
    syncData,
    getMetricsForDays,
    getMoodData,
  }

  return (
    <HealthDataContext.Provider value={value}>
      {children}
    </HealthDataContext.Provider>
  )
}

export function useHealthData() {
  const context = useContext(HealthDataContext)
  if (!context) {
    throw new Error('useHealthData must be used within a HealthDataProvider')
  }
  return context
}
