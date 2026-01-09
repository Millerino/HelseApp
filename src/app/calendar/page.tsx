'use client'

import { useState } from 'react'
import { ArrowLeft, Calendar, MapPin, Clock, Plus, X, Dumbbell, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useHealthData } from '@/providers/health-data-provider'
import { formatTime, formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { WORKOUT_TYPES } from '@/types'

const eventTypeColors = {
  work: { bg: 'bg-accent-blueMuted', text: 'text-accent-blue', dot: 'bg-accent-blue' },
  personal: { bg: 'bg-accent-greenMuted', text: 'text-accent-green', dot: 'bg-accent-green' },
  health: { bg: 'bg-accent-yellowMuted', text: 'text-accent-yellow', dot: 'bg-accent-yellow' },
  other: { bg: 'bg-background-muted', text: 'text-foreground-muted', dot: 'bg-foreground-subtle' },
}

export default function CalendarPage() {
  const { calendarEvents, deleteCalendarEvent, addCalendarEvent, addWorkout, todayMetrics } = useHealthData()
  const [showAddEvent, setShowAddEvent] = useState(false)
  const [showAddWorkout, setShowAddWorkout] = useState(false)
  const [newEvent, setNewEvent] = useState<{ title: string; start: string; end: string; type: 'work' | 'personal' | 'health' }>({ title: '', start: '', end: '', type: 'personal' })
  const [newWorkout, setNewWorkout] = useState({ type: 'running' as const, durationMin: 30 })
  const today = new Date()

  // Group events by time of day
  const morning = calendarEvents.filter(e => {
    const hour = new Date(e.start).getHours()
    return hour >= 6 && hour < 12
  })

  const afternoon = calendarEvents.filter(e => {
    const hour = new Date(e.start).getHours()
    return hour >= 12 && hour < 17
  })

  const evening = calendarEvents.filter(e => {
    const hour = new Date(e.start).getHours()
    return hour >= 17 || hour < 6
  })

  const handleAddEvent = () => {
    if (newEvent.title && newEvent.start && newEvent.end) {
      addCalendarEvent({
        title: newEvent.title,
        start: newEvent.start,
        end: newEvent.end,
        type: newEvent.type,
      })
      setNewEvent({ title: '', start: '', end: '', type: 'personal' })
      setShowAddEvent(false)
    }
  }

  const handleAddWorkout = () => {
    if (newWorkout.durationMin > 0) {
      addWorkout({
        type: newWorkout.type,
        durationMin: newWorkout.durationMin,
      })
      setNewWorkout({ type: 'running', durationMin: 30 })
      setShowAddWorkout(false)
    }
  }

  return (
    <div className="space-y-6 py-4 animate-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="icon-sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-foreground-subtle" />
            <h1 className="text-page-header">Calendar</h1>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setShowAddWorkout(true)}>
            <Dumbbell className="h-4 w-4 mr-1" />
            Log workout
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setShowAddEvent(true)}>
            <Plus className="h-4 w-4 mr-1" />
            New event
          </Button>
        </div>
      </div>

      {/* Today's date */}
      <div className="text-center py-4">
        <p className="text-lg font-semibold text-foreground capitalize">
          {formatDate(today, { weekday: true })}
        </p>
        <p className="text-small text-foreground-subtle mt-1">
          {calendarEvents.length} events today
        </p>
      </div>

      {/* Today's Workouts */}
      {todayMetrics && todayMetrics.workouts.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Dumbbell className="h-4 w-4 text-accent-green" />
              <CardTitle>Today's Workouts</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {todayMetrics.workouts.map((workout) => (
                <div
                  key={workout.id}
                  className="flex items-center justify-between p-3 bg-accent-greenMuted rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <Dumbbell className="h-4 w-4 text-accent-green" />
                    <div>
                      <p className="text-sm font-medium text-foreground capitalize">
                        {workout.type}
                      </p>
                      <p className="text-small text-foreground-subtle">
                        {workout.durationMin} min
                        {workout.calories && ` · ${workout.calories} kcal`}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Event type legend */}
      <div className="flex justify-center gap-4">
        <span className="flex items-center gap-1.5 text-small">
          <span className="w-2 h-2 rounded-full bg-accent-blue" />
          Work
        </span>
        <span className="flex items-center gap-1.5 text-small">
          <span className="w-2 h-2 rounded-full bg-accent-green" />
          Personal
        </span>
        <span className="flex items-center gap-1.5 text-small">
          <span className="w-2 h-2 rounded-full bg-accent-yellow" />
          Health
        </span>
      </div>

      {/* Timeline view */}
      <div className="space-y-6">
        {morning.length > 0 && (
          <TimeSection title="Morning" events={morning} onDelete={deleteCalendarEvent} />
        )}
        {afternoon.length > 0 && (
          <TimeSection title="Afternoon" events={afternoon} onDelete={deleteCalendarEvent} />
        )}
        {evening.length > 0 && (
          <TimeSection title="Evening" events={evening} onDelete={deleteCalendarEvent} />
        )}
      </div>

      {calendarEvents.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 mx-auto text-foreground-subtle mb-4" />
            <p className="text-foreground-muted">No events today</p>
            <p className="text-small text-foreground-subtle mt-1">
              Enjoy the free time!
            </p>
          </CardContent>
        </Card>
      )}

      {/* Add Event Dialog */}
      <Dialog open={showAddEvent} onOpenChange={setShowAddEvent}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Add Event</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-small text-foreground-subtle">Title</label>
              <Input
                placeholder="Event title"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-small text-foreground-subtle">Start</label>
                <Input
                  type="datetime-local"
                  value={newEvent.start}
                  onChange={(e) => setNewEvent({ ...newEvent, start: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-small text-foreground-subtle">End</label>
                <Input
                  type="datetime-local"
                  value={newEvent.end}
                  onChange={(e) => setNewEvent({ ...newEvent, end: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-small text-foreground-subtle">Type</label>
              <div className="flex gap-2">
                {(['work', 'personal', 'health'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setNewEvent({ ...newEvent, type })}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-small font-medium capitalize transition-colors',
                      newEvent.type === type
                        ? eventTypeColors[type].bg + ' ' + eventTypeColors[type].text
                        : 'bg-background-muted text-foreground-muted'
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setShowAddEvent(false)}>Cancel</Button>
            <Button onClick={handleAddEvent}>Add Event</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Workout Dialog */}
      <Dialog open={showAddWorkout} onOpenChange={setShowAddWorkout}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Log Workout</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-small text-foreground-subtle">Workout Type</label>
              <div className="grid grid-cols-3 gap-2">
                {WORKOUT_TYPES.map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setNewWorkout({ ...newWorkout, type: value as any })}
                    className={cn(
                      'px-3 py-2 rounded-lg text-small font-medium transition-colors',
                      newWorkout.type === value
                        ? 'bg-accent-greenMuted text-accent-green'
                        : 'bg-background-muted text-foreground-muted hover:bg-background-subtle'
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-small text-foreground-subtle">Duration (minutes)</label>
              <Input
                type="number"
                placeholder="30"
                value={newWorkout.durationMin}
                onChange={(e) => setNewWorkout({ ...newWorkout, durationMin: parseInt(e.target.value) || 0 })}
                min={1}
                max={480}
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setShowAddWorkout(false)}>Cancel</Button>
            <Button onClick={handleAddWorkout}>Log Workout</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function TimeSection({ title, events, onDelete }: { title: string; events: any[]; onDelete: (id: string) => void }) {
  return (
    <div>
      <h2 className="text-small font-medium text-foreground-subtle mb-3 px-1">
        {title}
      </h2>
      <div className="space-y-3">
        {events.map((event) => {
          const colors = eventTypeColors[event.type as keyof typeof eventTypeColors] ?? eventTypeColors.other

          return (
            <Card key={event.id} className="group">
              <CardContent className="py-4">
                <div className="flex gap-4">
                  {/* Time column */}
                  <div className="w-16 shrink-0 text-center">
                    <p className="text-sm font-medium text-foreground">
                      {formatTime(event.start)}
                    </p>
                    <p className="text-small text-foreground-subtle">
                      {formatTime(event.end)}
                    </p>
                  </div>

                  {/* Divider */}
                  <div className="relative">
                    <div className={cn('w-1 h-full rounded-full', colors.dot)} />
                  </div>

                  {/* Event details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-medium text-foreground">
                        {event.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className={cn('shrink-0', colors.bg, colors.text)}>
                          {event.type === 'work' && 'Work'}
                          {event.type === 'personal' && 'Personal'}
                          {event.type === 'health' && 'Health'}
                          {!event.type && 'Other'}
                        </Badge>
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            onDelete(event.id)
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-accent-redMuted text-foreground-subtle hover:text-accent-red transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {event.location && (
                      <div className="flex items-center gap-1.5 mt-2 text-small text-foreground-subtle">
                        <MapPin className="h-3 w-3" />
                        {event.location}
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 mt-1 text-small text-foreground-subtle">
                      <Clock className="h-3 w-3" />
                      {calculateDuration(event.start, event.end)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function calculateDuration(start: string, end: string): string {
  const startDate = new Date(start)
  const endDate = new Date(end)
  const diffMinutes = Math.round((endDate.getTime() - startDate.getTime()) / 60000)

  if (diffMinutes < 60) return `${diffMinutes} min`
  const hours = Math.floor(diffMinutes / 60)
  const mins = diffMinutes % 60
  if (mins === 0) return `${hours} hour${hours > 1 ? 's' : ''}`
  return `${hours}h ${mins}m`
}
