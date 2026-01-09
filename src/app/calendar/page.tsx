'use client'

import { ArrowLeft, Calendar, MapPin, Clock, Plus } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useHealthData } from '@/providers/health-data-provider'
import { formatTime, formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

const eventTypeColors = {
  work: { bg: 'bg-accent-blueMuted', text: 'text-accent-blue', dot: 'bg-accent-blue' },
  personal: { bg: 'bg-accent-greenMuted', text: 'text-accent-green', dot: 'bg-accent-green' },
  health: { bg: 'bg-accent-yellowMuted', text: 'text-accent-yellow', dot: 'bg-accent-yellow' },
  other: { bg: 'bg-background-muted', text: 'text-foreground-muted', dot: 'bg-foreground-subtle' },
}

export default function CalendarPage() {
  const { calendarEvents } = useHealthData()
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
        <Button variant="secondary" size="sm" disabled>
          <Plus className="h-4 w-4 mr-1" />
          New event
        </Button>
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
          <TimeSection title="Morning" events={morning} />
        )}
        {afternoon.length > 0 && (
          <TimeSection title="Afternoon" events={afternoon} />
        )}
        {evening.length > 0 && (
          <TimeSection title="Evening" events={evening} />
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

      {/* Info card */}
      <Card>
        <CardContent className="py-4">
          <p className="text-small text-foreground-subtle text-center">
            Calendar integration coming soon. Showing demo data for now.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

function TimeSection({ title, events }: { title: string; events: any[] }) {
  return (
    <div>
      <h2 className="text-small font-medium text-foreground-subtle mb-3 px-1">
        {title}
      </h2>
      <div className="space-y-3">
        {events.map((event) => {
          const colors = eventTypeColors[event.type as keyof typeof eventTypeColors] ?? eventTypeColors.other

          return (
            <Card key={event.id}>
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
                      <Badge variant="secondary" className={cn('shrink-0', colors.bg, colors.text)}>
                        {event.type === 'work' && 'Work'}
                        {event.type === 'personal' && 'Personal'}
                        {event.type === 'health' && 'Health'}
                        {!event.type && 'Other'}
                      </Badge>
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
