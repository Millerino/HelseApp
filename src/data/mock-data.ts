/**
 * Pre-generated mock data for consistent development experience
 * In production, this would be replaced by actual API calls
 */

import type { DailyMetrics, CalendarEvent, JournalEntry } from '@/types'
import {
  generate30DaysMetrics,
  generateTodayCalendarEvents,
  generateJournalEntries,
} from './mock-generator'

// Generate consistent mock data
export const mockMetrics: DailyMetrics[] = generate30DaysMetrics()
export const mockCalendarEvents: CalendarEvent[] = generateTodayCalendarEvents()
export const mockJournalEntries: JournalEntry[] = generateJournalEntries()

// Export today's metrics for quick access
export const todayMetrics: DailyMetrics = mockMetrics[mockMetrics.length - 1]

// Export helpers for data access
export function getMetricsForDate(date: string): DailyMetrics | undefined {
  return mockMetrics.find(m => m.date === date)
}

export function getMetricsRange(days: number): DailyMetrics[] {
  return mockMetrics.slice(-days)
}

export function getLast14Days(): DailyMetrics[] {
  return getMetricsRange(14)
}

export function getLast30Days(): DailyMetrics[] {
  return getMetricsRange(30)
}
