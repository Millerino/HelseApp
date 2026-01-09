'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'
import { BookOpen, ChevronRight, Plus } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useHealthData } from '@/providers/health-data-provider'
import { AVAILABLE_TAGS } from '@/types'
import { cn } from '@/lib/utils'

export function LogCard() {
  const { journalEntries, addJournalEntry } = useHealthData()
  const [text, setText] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!text.trim() && selectedTags.length === 0) return

    addJournalEntry({
      dateTime: new Date().toISOString(),
      text: text.trim(),
      tags: selectedTags,
    })

    setText('')
    setSelectedTags([])
  }, [text, selectedTags, addJournalEntry])

  const toggleTag = useCallback((tag: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }, [])

  const recentEntry = journalEntries[0]

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-foreground-subtle" />
            <CardTitle>Logg</CardTitle>
          </div>
          <Link href="/log" onClick={(e) => e.stopPropagation()}>
            <ChevronRight className="h-4 w-4 text-foreground-subtle hover:text-foreground" />
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex gap-2">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Hvordan føler du deg?"
              className="flex-1"
              onClick={(e) => e.stopPropagation()}
            />
            <Button
              type="submit"
              size="icon"
              variant="secondary"
              disabled={!text.trim() && selectedTags.length === 0}
              onClick={(e) => e.stopPropagation()}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {AVAILABLE_TAGS.slice(0, 6).map((tag) => (
              <Badge
                key={tag}
                variant={selectedTags.includes(tag) ? 'default' : 'outline'}
                className={cn(
                  'cursor-pointer transition-colors text-xs',
                  selectedTags.includes(tag) && 'bg-foreground text-background'
                )}
                onClick={(e) => toggleTag(tag, e)}
              >
                {tag}
              </Badge>
            ))}
          </div>
        </form>

        {recentEntry && (
          <div className="mt-4 pt-3 border-t border-border">
            <p className="text-small text-foreground-subtle mb-1">Siste notat:</p>
            <p className="text-sm text-foreground line-clamp-2">{recentEntry.text}</p>
            {recentEntry.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {recentEntry.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
