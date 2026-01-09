'use client'

import Link from 'next/link'
import { Calendar, ChevronRight, MapPin, Clock } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { useHealthData } from '@/providers/health-data-provider'
import { formatTime } from '@/lib/utils'
import { cn } from '@/lib/utils'

const eventTypeColors = {
  work: 'bg-accent-blueMuted text-accent-blue',
  personal: 'bg-accent-greenMuted text-accent-green',
  health: 'bg-accent-yellowMuted text-accent-yellow',
  other: 'bg-background-muted text-foreground-muted',
}

export function CalendarCard() {
  const { calendarEvents } = useHealthData()

  // Show max 4 events
  const displayEvents = calendarEvents.slice(0, 4)
  const hasMore = calendarEvents.length > 4

  return (
    <Link href="/calendar">
      <Card className="cursor-pointer transition-all hover:shadow-card-hover">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-foreground-subtle" />
              <CardTitle>I dag</CardTitle>
            </div>
            <ChevronRight className="h-4 w-4 text-foreground-subtle" />
          </div>
        </CardHeader>
        <CardContent>
          {displayEvents.length === 0 ? (
            <p className="text-small text-foreground-subtle py-4 text-center">
              Ingen avtaler i dag
            </p>
          ) : (
            <div className="space-y-3">
              {displayEvents.map((event) => (
                <div key={event.id} className="flex items-start gap-3">
                  <div
                    className={cn(
                      'w-1 h-full min-h-[2.5rem] rounded-full shrink-0',
                      event.type === 'work' && 'bg-accent-blue',
                      event.type === 'personal' && 'bg-accent-green',
                      event.type === 'health' && 'bg-accent-yellow',
                      !event.type && 'bg-foreground-subtle'
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {event.title}
                    </p>
                    <div className="flex items-center gap-2 text-small text-foreground-subtle mt-0.5">
                      <Clock className="h-3 w-3" />
                      <span>
                        {formatTime(event.start)} – {formatTime(event.end)}
                      </span>
                    </div>
                    {event.location && (
                      <div className="flex items-center gap-2 text-small text-foreground-subtle mt-0.5">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {hasMore && (
                <p className="text-small text-foreground-subtle text-center pt-1">
                  + {calendarEvents.length - 4} flere avtaler
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
