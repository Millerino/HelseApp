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
import type { DailyMetrics, CalendarEvent, JournalEntry, BaselineData } from '@/types'
import { mockMetrics, mockCalendarEvents, mockJournalEntries } from '@/data/mock-data'
import { calculateBaseline } from '@/lib/calculations'
import { simulateNewSyncData } from '@/data/mock-generator'
import { toISODateString } from '@/lib/utils'

interface HealthDataContextType {
  // Metrics data
  metrics: DailyMetrics[]
  todayMetrics: DailyMetrics | null
  baseline: BaselineData

  // Calendar data
  calendarEvents: CalendarEvent[]

  // Journal data
  journalEntries: JournalEntry[]
  addJournalEntry: (entry: Omit<JournalEntry, 'id'>) => void
  deleteJournalEntry: (id: string) => void

  // Sync status
  lastSyncTime: Date | null
  isSyncing: boolean
  syncData: () => Promise<void>

  // Data access helpers
  getMetricsForDays: (days: number) => DailyMetrics[]
}

const HealthDataContext = createContext<HealthDataContextType | null>(null)

export function HealthDataProvider({ children }: { children: React.ReactNode }) {
  const [metrics, setMetrics] = useState<DailyMetrics[]>(mockMetrics)
  const [calendarEvents] = useState<CalendarEvent[]>(mockCalendarEvents)
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(mockJournalEntries)
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(new Date())
  const [isSyncing, setIsSyncing] = useState(false)

  // Calculate today's metrics
  const today = toISODateString(new Date())
  const todayMetrics = metrics.find(m => m.date === today) ?? metrics[metrics.length - 1]

  // Calculate baseline from 14-day moving average
  const baseline = calculateBaseline(metrics)

  // Simulate syncing new data
  const syncData = useCallback(async () => {
    setIsSyncing(true)

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500))

    // Update metrics with simulated new data
    setMetrics(prev => simulateNewSyncData(prev))
    setLastSyncTime(new Date())
    setIsSyncing(false)
  }, [])

  // Add journal entry
  const addJournalEntry = useCallback((entry: Omit<JournalEntry, 'id'>) => {
    const newEntry: JournalEntry = {
      ...entry,
      id: Math.random().toString(36).substring(2, 11),
    }
    setJournalEntries(prev => [newEntry, ...prev])
  }, [])

  // Delete journal entry
  const deleteJournalEntry = useCallback((id: string) => {
    setJournalEntries(prev => prev.filter(e => e.id !== id))
  }, [])

  // Get metrics for last N days
  const getMetricsForDays = useCallback((days: number) => {
    return metrics.slice(-days)
  }, [metrics])

  const value: HealthDataContextType = {
    metrics,
    todayMetrics,
    baseline,
    calendarEvents,
    journalEntries,
    addJournalEntry,
    deleteJournalEntry,
    lastSyncTime,
    isSyncing,
    syncData,
    getMetricsForDays,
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
