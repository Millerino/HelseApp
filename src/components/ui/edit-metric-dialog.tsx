'use client'

import { useState, useEffect } from 'react'
import { Pencil, X } from 'lucide-react'
import { Button } from './button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './dialog'
import { Input } from './input'
import { cn } from '@/lib/utils'

interface EditMetricDialogProps {
  title: string
  value: number
  unit: string
  onSave: (value: number) => void
  min?: number
  max?: number
  step?: number
  description?: string
}

export function EditMetricDialog({
  title,
  value,
  unit,
  onSave,
  min = 0,
  max = 99999,
  step = 1,
  description,
}: EditMetricDialogProps) {
  const [open, setOpen] = useState(false)
  const [editValue, setEditValue] = useState(value.toString())

  useEffect(() => {
    setEditValue(value.toString())
  }, [value, open])

  const handleSave = () => {
    const numValue = parseFloat(editValue)
    if (!isNaN(numValue) && numValue >= min && numValue <= max) {
      onSave(numValue)
      setOpen(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave()
    }
  }

  return (
    <>
      <button
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setOpen(true)
        }}
        className={cn(
          'inline-flex items-center justify-center',
          'w-6 h-6 rounded-full',
          'bg-background-muted hover:bg-background-subtle',
          'text-foreground-subtle hover:text-foreground',
          'transition-all duration-200',
          'opacity-0 group-hover:opacity-100'
        )}
        aria-label={`Edit ${title}`}
      >
        <Pencil className="h-3 w-3" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[340px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Edit {title}
            </DialogTitle>
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>

          <div className="py-4">
            <div className="flex items-center gap-3">
              <Input
                type="number"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                min={min}
                max={max}
                step={step}
                className="text-lg font-medium"
                autoFocus
              />
              <span className="text-foreground-muted shrink-0">{unit}</span>
            </div>

            <div className="flex items-center justify-between mt-2 text-small text-foreground-subtle">
              <span>Range: {min} - {max}</span>
              <span>Current: {value}</span>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={isNaN(parseFloat(editValue))}
            >
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
