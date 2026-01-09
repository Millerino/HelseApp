'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { CalendarDays, ChevronUp, ChevronDown, Dumbbell, Sofa, Zap } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { useHealthData } from '@/providers/health-data-provider'
import { toISODateString } from '@/lib/utils'
import { cn } from '@/lib/utils'
import type { DayPlan } from '@/types'

const dayTypeConfig = {
  workout: {
    icon: Dumbbell,
    label: 'Workout',
    bg: 'bg-accent-greenMuted',
    text: 'text-accent-green',
    border: 'border-accent-green/30',
  },
  rest: {
    icon: Sofa,
    label: 'Rest',
    bg: 'bg-accent-blueMuted',
    text: 'text-accent-blue',
    border: 'border-accent-blue/30',
  },
  light: {
    icon: Zap,
    label: 'Light',
    bg: 'bg-accent-yellowMuted',
    text: 'text-accent-yellow',
    border: 'border-accent-yellow/30',
  },
}

function getDayName(date: Date, isToday: boolean): string {
  if (isToday) return 'Today'
  const diff = Math.round((date.getTime() - new Date().setHours(0, 0, 0, 0)) / (1000 * 60 * 60 * 24))
  if (diff === -1) return 'Yesterday'
  if (diff === 1) return 'Tomorrow'
  return date.toLocaleDateString('en-US', { weekday: 'short' })
}

function getDateLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function DayPlannerCard() {
  const { dayPlans, setDayPlan, getDayPlan } = useHealthData()
  const [centerIndex, setCenterIndex] = useState(3) // Today is at index 3 (middle of 7 days)
  const containerRef = useRef<HTMLDivElement>(null)

  // Generate 7 days centered on today
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() + (i - 3))
    return {
      date: toISODateString(date),
      dateObj: date,
      isToday: i === 3,
      isPast: i < 3,
    }
  })

  const visibleDays = days.slice(centerIndex - 1, centerIndex + 2)

  const scrollUp = useCallback(() => {
    setCenterIndex(prev => Math.max(1, prev - 1))
  }, [])

  const scrollDown = useCallback(() => {
    setCenterIndex(prev => Math.min(5, prev + 1))
  }, [])

  const cycleDayType = useCallback((dateStr: string) => {
    const current = getDayPlan(dateStr)
    const types: DayPlan['type'][] = ['workout', 'rest', 'light']
    const currentIndex = current ? types.indexOf(current.type) : -1
    const nextType = types[(currentIndex + 1) % 3]
    setDayPlan({ date: dateStr, type: nextType })
  }, [getDayPlan, setDayPlan])

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-foreground-subtle" />
          <CardTitle>Training Schedule</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Scroll up button */}
          <button
            onClick={scrollUp}
            disabled={centerIndex <= 1}
            className={cn(
              'absolute -top-1 left-1/2 -translate-x-1/2 z-10',
              'w-8 h-6 flex items-center justify-center',
              'text-foreground-subtle hover:text-foreground',
              'transition-all duration-200',
              centerIndex <= 1 && 'opacity-30 cursor-not-allowed'
            )}
          >
            <ChevronUp className="h-4 w-4" />
          </button>

          {/* Days container with scroll effect */}
          <div
            ref={containerRef}
            className="py-6 space-y-2 overflow-hidden"
          >
            {visibleDays.map((day, idx) => {
              const plan = getDayPlan(day.date)
              const type = plan?.type || 'workout'
              const config = dayTypeConfig[type]
              const Icon = config.icon
              const isCenter = idx === 1

              return (
                <button
                  key={day.date}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    cycleDayType(day.date)
                  }}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl',
                    'transition-all duration-300 ease-out',
                    'border',
                    isCenter ? [
                      config.bg,
                      config.border,
                      'scale-100 opacity-100',
                    ] : [
                      'bg-background-subtle/50 border-transparent',
                      'scale-95 opacity-60',
                    ],
                    day.isPast && !isCenter && 'opacity-40',
                    'hover:opacity-100 hover:scale-[0.98]'
                  )}
                >
                  <div className={cn(
                    'w-9 h-9 rounded-lg flex items-center justify-center',
                    'transition-colors duration-300',
                    isCenter ? 'bg-background' : 'bg-background-muted'
                  )}>
                    <Icon className={cn(
                      'h-4 w-4 transition-colors',
                      isCenter ? config.text : 'text-foreground-subtle'
                    )} />
                  </div>

                  <div className="flex-1 text-left">
                    <p className={cn(
                      'text-sm font-medium',
                      isCenter ? 'text-foreground' : 'text-foreground-muted'
                    )}>
                      {getDayName(day.dateObj, day.isToday)}
                    </p>
                    <p className="text-small text-foreground-subtle">
                      {getDateLabel(day.dateObj)}
                    </p>
                  </div>

                  <span className={cn(
                    'text-small font-medium px-2 py-0.5 rounded-md',
                    'transition-colors duration-300',
                    isCenter ? [config.bg, config.text] : 'text-foreground-subtle'
                  )}>
                    {config.label}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Scroll down button */}
          <button
            onClick={scrollDown}
            disabled={centerIndex >= 5}
            className={cn(
              'absolute -bottom-1 left-1/2 -translate-x-1/2 z-10',
              'w-8 h-6 flex items-center justify-center',
              'text-foreground-subtle hover:text-foreground',
              'transition-all duration-200',
              centerIndex >= 5 && 'opacity-30 cursor-not-allowed'
            )}
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        {/* Legend */}
        <div className="flex justify-center gap-4 mt-3 pt-3 border-t border-border">
          {Object.entries(dayTypeConfig).map(([key, config]) => (
            <span key={key} className="flex items-center gap-1.5 text-small text-foreground-subtle">
              <span className={cn('w-2 h-2 rounded-full', config.bg.replace('Muted', ''))} />
              {config.label}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
