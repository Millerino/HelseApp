import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Combines Tailwind classes with clsx, handling conflicts properly
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a number with thousand separators
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('nb-NO')
}

/**
 * Format minutes to hours and minutes string
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours === 0) return `${mins}m`
  if (mins === 0) return `${hours}t`
  return `${hours}t ${mins}m`
}

/**
 * Format time in HH:MM format
 */
export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' })
}

/**
 * Format date in Norwegian style
 */
export function formatDate(date: Date | string, options?: { weekday?: boolean }): string {
  const d = typeof date === 'string' ? new Date(date) : date

  if (options?.weekday) {
    return d.toLocaleDateString('nb-NO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
  }

  return d.toLocaleDateString('nb-NO', {
    day: 'numeric',
    month: 'short',
  })
}

/**
 * Get ISO date string (YYYY-MM-DD) from Date
 */
export function toISODateString(date: Date): string {
  return date.toISOString().split('T')[0]
}

/**
 * Generate a random ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}
