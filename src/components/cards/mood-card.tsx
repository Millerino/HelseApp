'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'
import { Smile, ChevronRight, Meh, Frown, Heart, PartyPopper } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { useHealthData } from '@/providers/health-data-provider'
import { cn } from '@/lib/utils'

const moodConfig = {
  1: { icon: Frown, label: 'Rough', color: 'text-accent-red', bg: 'bg-accent-redMuted' },
  2: { icon: Frown, label: 'Low', color: 'text-accent-yellow', bg: 'bg-accent-yellowMuted' },
  3: { icon: Meh, label: 'Okay', color: 'text-foreground-muted', bg: 'bg-background-muted' },
  4: { icon: Smile, label: 'Good', color: 'text-accent-green', bg: 'bg-accent-greenMuted' },
  5: { icon: PartyPopper, label: 'Great', color: 'text-accent-blue', bg: 'bg-accent-blueMuted' },
}

export function MoodCard() {
  const { journalEntries, addJournalEntry, deleteJournalEntry, todayMetrics, getMoodData } = useHealthData()
  const [selectedMood, setSelectedMood] = useState<number | null>(null)

  // Find today's mood entry
  const today = new Date().toISOString().split('T')[0]
  const todayEntry = journalEntries.find(e => e.dateTime.startsWith(today) && e.mood)
  const currentMood = todayEntry?.mood ?? selectedMood

  // Get mood data for last 7 days
  const moodData = getMoodData(7)
  const avgMood = moodData.length > 0
    ? Math.round(moodData.reduce((sum, m) => sum + m.mood, 0) / moodData.length * 10) / 10
    : null

  // Get sleep score for correlation
  const sleepScore = todayMetrics?.sleep.score

  const handleMoodSelect = useCallback((mood: 1 | 2 | 3 | 4 | 5) => {
    // If clicking the same mood, deselect it
    if (currentMood === mood) {
      if (todayEntry) {
        deleteJournalEntry(todayEntry.id)
      }
      setSelectedMood(null)
      return
    }

    // If there's an existing entry, remove it first
    if (todayEntry) {
      deleteJournalEntry(todayEntry.id)
    }

    setSelectedMood(mood)
    addJournalEntry({
      dateTime: new Date().toISOString(),
      text: `Mood: ${moodConfig[mood].label}`,
      tags: [],
      mood,
    })
  }, [addJournalEntry, deleteJournalEntry, currentMood, todayEntry])

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-foreground-subtle" />
            <CardTitle>Mood</CardTitle>
          </div>
          <Link href="/log" onClick={(e) => e.stopPropagation()}>
            <ChevronRight className="h-4 w-4 text-foreground-subtle hover:text-foreground" />
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {/* Mood selector - click again to deselect */}
        <div className="flex justify-between gap-1 mb-4">
          {([1, 2, 3, 4, 5] as const).map((mood) => {
            const config = moodConfig[mood]
            const Icon = config.icon
            const isSelected = currentMood === mood

            return (
              <button
                key={mood}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  handleMoodSelect(mood)
                }}
                className={cn(
                  'flex-1 flex flex-col items-center gap-1 py-2 px-1 rounded-lg',
                  'transition-all duration-200',
                  isSelected ? [config.bg, 'scale-105 ring-2 ring-offset-1 ring-offset-background', `ring-${config.color.replace('text-', '')}/30`] : 'hover:bg-background-muted',
                )}
              >
                <Icon className={cn(
                  'h-5 w-5 transition-colors',
                  isSelected ? config.color : 'text-foreground-subtle'
                )} />
                <span className={cn(
                  'text-[10px] font-medium',
                  isSelected ? config.color : 'text-foreground-subtle'
                )}>
                  {config.label}
                </span>
              </button>
            )
          })}
        </div>

        {currentMood && (
          <p className="text-[11px] text-foreground-subtle text-center mb-3">
            Click again to change
          </p>
        )}

        {/* Stats row */}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="text-center flex-1">
            <p className="text-small text-foreground-subtle">7-day avg</p>
            <p className="text-sm font-medium text-foreground">
              {avgMood ? avgMood.toFixed(1) : '—'}
            </p>
          </div>

          {sleepScore && (
            <>
              <div className="w-px h-8 bg-border" />
              <div className="text-center flex-1">
                <p className="text-small text-foreground-subtle">Sleep score</p>
                <p className="text-sm font-medium text-foreground">{sleepScore}</p>
              </div>
            </>
          )}

          <div className="w-px h-8 bg-border" />

          <div className="text-center flex-1">
            <p className="text-small text-foreground-subtle">Entries</p>
            <p className="text-sm font-medium text-foreground">{moodData.length}</p>
          </div>
        </div>

        {/* Correlation hint */}
        {sleepScore && avgMood && (
          <p className="text-small text-foreground-subtle text-center mt-3 pt-3 border-t border-border">
            {sleepScore >= 80 && avgMood >= 4
              ? 'Good sleep correlates with better mood'
              : sleepScore < 70 && avgMood < 3
              ? 'Sleep quality may be affecting mood'
              : 'Track more days to see patterns'}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
