'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SortableCardProps {
  id: string
  children: React.ReactNode
}

export function SortableCard({ id, children }: SortableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'relative group',
        isDragging && 'z-50 opacity-90'
      )}
    >
      <button
        className={cn(
          'absolute -left-2 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-button',
          'opacity-0 group-hover:opacity-100 transition-opacity',
          'bg-background-card shadow-card hover:shadow-card-hover',
          'cursor-grab active:cursor-grabbing',
          'focus:outline-none focus:ring-2 focus:ring-foreground-subtle'
        )}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4 text-foreground-subtle" />
      </button>
      {children}
    </div>
  )
}
