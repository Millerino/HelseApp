'use client'

import { useCallback } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { SortableCard } from './sortable-card'
import {
  SleepCard,
  HRVCard,
  RestingHRCard,
  ActivityCard,
  CalendarCard,
  LogCard,
  DayPlannerCard,
  MoodCard,
} from '@/components/cards'
import { useSettingsStore } from '@/store/settings-store'
import type { CardId } from '@/types'

const cardComponents: Record<CardId, React.ComponentType> = {
  sleep: SleepCard,
  hrv: HRVCard,
  restingHr: RestingHRCard,
  activity: ActivityCard,
  calendar: CalendarCard,
  log: LogCard,
  dayPlan: DayPlannerCard,
  mood: MoodCard,
}

export function CardGrid() {
  const { cardOrder, disabledCards, setCardOrder } = useSettingsStore()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = cardOrder.indexOf(active.id as CardId)
      const newIndex = cardOrder.indexOf(over.id as CardId)
      setCardOrder(arrayMove(cardOrder, oldIndex, newIndex))
    }
  }, [cardOrder, setCardOrder])

  const visibleCards = cardOrder.filter(id => !disabledCards.includes(id))

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={visibleCards} strategy={verticalListSortingStrategy}>
        <div className="grid gap-4 md:grid-cols-2">
          {visibleCards.map((cardId) => {
            const CardComponent = cardComponents[cardId]
            if (!CardComponent) return null

            return (
              <SortableCard key={cardId} id={cardId}>
                <CardComponent />
              </SortableCard>
            )
          })}
        </div>
      </SortableContext>
    </DndContext>
  )
}
