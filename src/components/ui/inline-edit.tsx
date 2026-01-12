'use client'

import { useState, useRef, useEffect } from 'react'
import { Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface InlineEditProps {
  value: number | string
  onSave: (value: number | string) => void
  type?: 'number' | 'text'
  unit?: string
  className?: string
  min?: number
  max?: number
  step?: number
  placeholder?: string
}

export function InlineEdit({
  value,
  onSave,
  type = 'number',
  unit,
  className,
  min,
  max,
  step = 1,
  placeholder,
}: InlineEditProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value.toString())
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  useEffect(() => {
    setEditValue(value.toString())
  }, [value])

  const handleSave = () => {
    if (type === 'number') {
      const numValue = parseFloat(editValue)
      if (!isNaN(numValue)) {
        const clampedValue = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, numValue))
        onSave(clampedValue)
      }
    } else {
      onSave(editValue)
    }
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditValue(value.toString())
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  if (isEditing) {
    return (
      <div className="inline-flex items-center gap-2">
        <input
          ref={inputRef}
          type={type}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          className={cn(
            'bg-background-muted border border-border rounded-lg px-3 py-1',
            'text-metric text-foreground font-semibold',
            'focus:outline-none focus:ring-2 focus:ring-accent-green/50',
            'w-24',
            className
          )}
        />
        {unit && (
          <span className="text-secondary text-foreground-muted">{unit}</span>
        )}
      </div>
    )
  }

  return (
    <button
      onClick={() => setIsEditing(true)}
      className={cn(
        'group inline-flex items-baseline gap-1 cursor-pointer',
        'hover:bg-background-muted rounded-lg px-2 py-1 -mx-2 -my-1',
        'transition-colors duration-150',
        className
      )}
      title="Click to edit"
    >
      <span className="text-metric text-foreground">
        {value}
      </span>
      {unit && (
        <span className="text-secondary text-foreground-muted">{unit}</span>
      )}
      <span className="text-[10px] text-foreground-subtle opacity-0 group-hover:opacity-100 ml-1 transition-opacity">
        edit
      </span>
    </button>
  )
}

// Simpler text-only inline edit for descriptions
interface InlineTextEditProps {
  value: string
  onSave: (value: string) => void
  placeholder?: string
  className?: string
  multiline?: boolean
}

export function InlineTextEdit({
  value,
  onSave,
  placeholder = 'Click to add...',
  className,
  multiline = false,
}: InlineTextEditProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isEditing])

  useEffect(() => {
    setEditValue(value)
  }, [value])

  const handleSave = () => {
    onSave(editValue)
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline) {
      handleSave()
    } else if (e.key === 'Escape') {
      setEditValue(value)
      setIsEditing(false)
    }
  }

  if (isEditing) {
    if (multiline) {
      return (
        <textarea
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          placeholder={placeholder}
          rows={3}
          className={cn(
            'w-full bg-background-muted border border-border rounded-lg px-3 py-2',
            'text-sm text-foreground',
            'focus:outline-none focus:ring-2 focus:ring-accent-green/50',
            'resize-none',
            className
          )}
        />
      )
    }

    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        type="text"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleSave}
        placeholder={placeholder}
        className={cn(
          'w-full bg-background-muted border border-border rounded-lg px-3 py-2',
          'text-sm text-foreground',
          'focus:outline-none focus:ring-2 focus:ring-accent-green/50',
          className
        )}
      />
    )
  }

  return (
    <button
      onClick={() => setIsEditing(true)}
      className={cn(
        'w-full text-left px-3 py-2 rounded-lg',
        'hover:bg-background-muted transition-colors',
        'text-sm',
        value ? 'text-foreground' : 'text-foreground-subtle italic',
        className
      )}
    >
      {value || placeholder}
    </button>
  )
}
