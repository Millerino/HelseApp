'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Calendar, ChevronRight, MapPin, Clock, Trash2, Plus, X } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
  const { calendarEvents, deleteCalendarEvent, addCalendarEvent } = useHealthData()
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [quickTitle, setQuickTitle] = useState('')
  const [quickTime, setQuickTime] = useState('')

  // Show max 3 events to leave room for quick add
  const displayEvents = calendarEvents.slice(0, 3)
  const hasMore = calendarEvents.length > 3

  const handleQuickAdd = () => {
    if (quickTitle && quickTime) {
      const today = new Date().toISOString().split('T')[0]
      const startTime = `${today}T${quickTime}:00`
      const endDate = new Date(`${today}T${quickTime}:00`)
      endDate.setHours(endDate.getHours() + 1)

      addCalendarEvent({
        title: quickTitle,
        start: startTime,
        end: endDate.toISOString(),
        type: 'personal',
      })
      setQuickTitle('')
      setQuickTime('')
      setShowQuickAdd(false)
    }
  }

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    e.stopPropagation()
    deleteCalendarEvent(id)
  }

  return (
    <Card className="transition-all hover:shadow-card-hover">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <Link href="/calendar" className="flex items-center gap-2 flex-1">
            <Calendar className="h-4 w-4 text-foreground-subtle" />
            <CardTitle>Today</CardTitle>
          </Link>
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setShowQuickAdd(!showQuickAdd)
              }}
              className="p-1 rounded-md hover:bg-background-muted text-foreground-subtle hover:text-foreground transition-colors"
            >
              {showQuickAdd ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </button>
            <Link href="/calendar">
              <ChevronRight className="h-4 w-4 text-foreground-subtle" />
            </Link>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Quick add form */}
        {showQuickAdd && (
          <div className="mb-3 p-3 bg-background-muted rounded-xl space-y-2">
            <Input
              placeholder="Event title"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleQuickAdd()}
              className="h-8 text-sm"
            />
            <div className="flex gap-2">
              <Input
                type="time"
                value={quickTime}
                onChange={(e) => setQuickTime(e.target.value)}
                className="h-8 text-sm flex-1"
              />
              <Button size="sm" onClick={handleQuickAdd} disabled={!quickTitle || !quickTime}>
                Add
              </Button>
            </div>
          </div>
        )}

        {displayEvents.length === 0 && !showQuickAdd ? (
          <div className="py-4 text-center">
            <p className="text-small text-foreground-subtle">No events today</p>
            <button
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setShowQuickAdd(true)
              }}
              className="text-small text-accent-green hover:underline mt-1"
            >
              Add one
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {displayEvents.map((event) => (
              <div key={event.id} className="group flex items-start gap-3">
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
                <button
                  onClick={(e) => handleDelete(e, event.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-accent-redMuted text-foreground-subtle hover:text-accent-red transition-all shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            {hasMore && (
              <Link href="/calendar" className="block">
                <p className="text-small text-foreground-subtle text-center pt-1 hover:text-foreground">
                  + {calendarEvents.length - 3} more events
                </p>
              </Link>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
