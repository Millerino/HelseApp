'use client'

/**
 * Zustand store for user settings
 * Persists to localStorage for cross-session persistence
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CardId, UserSettings } from '@/types'

interface SettingsState extends UserSettings {
  // Card management
  setCardOrder: (order: CardId[]) => void
  toggleCard: (cardId: CardId) => void
  isCardEnabled: (cardId: CardId) => boolean

  // Favorite metrics (max 3)
  setFavoriteMetrics: (metrics: string[]) => void
  toggleFavoriteMetric: (metricId: string) => void
  isFavoriteMetric: (metricId: string) => boolean

  // Theme
  setTheme: (theme: 'light' | 'dark') => void

  // Sync
  updateLastSyncTime: () => void

  // Reset
  resetSettings: () => void
}

const DEFAULT_CARD_ORDER: CardId[] = ['sleep', 'hrv', 'restingHr', 'activity', 'dayPlan', 'mood', 'calendar', 'log']

const DEFAULT_SETTINGS: UserSettings = {
  cardOrder: DEFAULT_CARD_ORDER,
  disabledCards: [],
  favoriteMetrics: ['hrv', 'sleep', 'steps'],
  theme: 'light',
  lastSyncTime: new Date().toISOString(),
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_SETTINGS,

      setCardOrder: (order) => set({ cardOrder: order }),

      toggleCard: (cardId) => set((state) => {
        const isDisabled = state.disabledCards.includes(cardId)
        if (isDisabled) {
          return { disabledCards: state.disabledCards.filter(id => id !== cardId) }
        } else {
          return { disabledCards: [...state.disabledCards, cardId] }
        }
      }),

      isCardEnabled: (cardId) => !get().disabledCards.includes(cardId),

      setFavoriteMetrics: (metrics) => set({ favoriteMetrics: metrics.slice(0, 3) }),

      toggleFavoriteMetric: (metricId) => set((state) => {
        const isFavorite = state.favoriteMetrics.includes(metricId)
        if (isFavorite) {
          return { favoriteMetrics: state.favoriteMetrics.filter(id => id !== metricId) }
        } else if (state.favoriteMetrics.length < 3) {
          return { favoriteMetrics: [...state.favoriteMetrics, metricId] }
        }
        return state // Max 3 favorites
      }),

      isFavoriteMetric: (metricId) => get().favoriteMetrics.includes(metricId),

      setTheme: (theme) => set({ theme }),

      updateLastSyncTime: () => set({ lastSyncTime: new Date().toISOString() }),

      resetSettings: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'helseapp-settings',
      // Only persist specific fields
      partialize: (state) => ({
        cardOrder: state.cardOrder,
        disabledCards: state.disabledCards,
        favoriteMetrics: state.favoriteMetrics,
        theme: state.theme,
        lastSyncTime: state.lastSyncTime,
      }),
    }
  )
)

// Available metrics for favorites
export const AVAILABLE_FAVORITE_METRICS = [
  { id: 'hrv', label: 'HRV', unit: 'ms' },
  { id: 'restingHr', label: 'Resting HR', unit: 'bpm' },
  { id: 'sleep', label: 'Sleep', unit: '' },
  { id: 'sleepScore', label: 'Sleep Score', unit: '' },
  { id: 'steps', label: 'Steps', unit: '' },
  { id: 'activeMinutes', label: 'Active min', unit: 'min' },
  { id: 'deepSleep', label: 'Deep Sleep', unit: '' },
] as const
