'use client'

import { useState, useCallback } from 'react'
import { ArrowLeft, BookOpen, Plus, Trash2, Download, Tag } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useHealthData } from '@/providers/health-data-provider'
import { AVAILABLE_TAGS } from '@/types'
import { formatDate, formatTime } from '@/lib/utils'
import { cn } from '@/lib/utils'

export default function LogPage() {
  const { journalEntries, addJournalEntry, deleteJournalEntry } = useHealthData()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newEntryText, setNewEntryText] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [filterTag, setFilterTag] = useState<string | null>(null)

  const handleSubmit = useCallback(() => {
    if (!newEntryText.trim() && selectedTags.length === 0) return

    addJournalEntry({
      dateTime: new Date().toISOString(),
      text: newEntryText.trim(),
      tags: selectedTags,
    })

    setNewEntryText('')
    setSelectedTags([])
    setIsDialogOpen(false)
  }, [newEntryText, selectedTags, addJournalEntry])

  const toggleTag = useCallback((tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    )
  }, [])

  const exportLog = useCallback(() => {
    const data = JSON.stringify(journalEntries, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `helse-logg-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [journalEntries])

  // Filter entries
  const filteredEntries = filterTag
    ? journalEntries.filter(e => e.tags.includes(filterTag))
    : journalEntries

  // Group entries by date
  const groupedEntries = filteredEntries.reduce((groups, entry) => {
    const date = entry.dateTime.split('T')[0]
    if (!groups[date]) groups[date] = []
    groups[date].push(entry)
    return groups
  }, {} as Record<string, typeof journalEntries>)

  // Get unique tags used in entries
  const usedTags = [...new Set(journalEntries.flatMap(e => e.tags))]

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
            <BookOpen className="h-5 w-5 text-foreground-subtle" />
            <h1 className="text-page-header">Logg</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon-sm" onClick={exportLog} title="Eksporter logg">
            <Download className="h-4 w-4" />
          </Button>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary" size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Nytt notat
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nytt loggnotat</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <Textarea
                  value={newEntryText}
                  onChange={(e) => setNewEntryText(e.target.value)}
                  placeholder="Hvordan føler du deg? Hva har skjedd i dag?"
                  rows={4}
                />

                <div>
                  <p className="text-small text-foreground-subtle mb-2">Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {AVAILABLE_TAGS.map((tag) => (
                      <Badge
                        key={tag}
                        variant={selectedTags.includes(tag) ? 'default' : 'outline'}
                        className={cn(
                          'cursor-pointer transition-colors',
                          selectedTags.includes(tag) && 'bg-foreground text-background'
                        )}
                        onClick={() => toggleTag(tag)}
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={!newEntryText.trim() && selectedTags.length === 0}
                  className="w-full"
                >
                  Lagre notat
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Tag filter */}
      {usedTags.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <Tag className="h-4 w-4 text-foreground-subtle shrink-0" />
          <Badge
            variant={filterTag === null ? 'default' : 'outline'}
            className="cursor-pointer shrink-0"
            onClick={() => setFilterTag(null)}
          >
            Alle
          </Badge>
          {usedTags.map((tag) => (
            <Badge
              key={tag}
              variant={filterTag === tag ? 'default' : 'outline'}
              className="cursor-pointer shrink-0"
              onClick={() => setFilterTag(tag)}
            >
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {/* Entries */}
      {Object.keys(groupedEntries).length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-foreground-subtle mb-4" />
            <p className="text-foreground-muted">Ingen notater ennå</p>
            <p className="text-small text-foreground-subtle mt-1">
              Logg hvordan du føler deg for å se sammenhenger over tid.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedEntries)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([date, entries]) => (
              <div key={date}>
                <h2 className="text-small font-medium text-foreground-subtle mb-3 px-1">
                  {formatDate(date)}
                </h2>
                <div className="space-y-3">
                  {entries.map((entry) => (
                    <Card key={entry.id}>
                      <CardContent className="py-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-foreground">
                              {entry.text || <span className="text-foreground-subtle italic">Ingen tekst</span>}
                            </p>
                            {entry.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {entry.tags.map((tag) => (
                                  <Badge key={tag} variant="secondary" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                            <p className="text-small text-foreground-subtle mt-2">
                              {formatTime(entry.dateTime)}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => deleteJournalEntry(entry.id)}
                            className="text-foreground-subtle hover:text-accent-red shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Stats card */}
      <Card>
        <CardHeader>
          <CardTitle>Statistikk</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-3 rounded-card bg-background-muted">
              <p className="text-lg font-semibold">{journalEntries.length}</p>
              <p className="text-small text-foreground-subtle">Totalt notater</p>
            </div>
            <div className="p-3 rounded-card bg-background-muted">
              <p className="text-lg font-semibold">{usedTags.length}</p>
              <p className="text-small text-foreground-subtle">Unike tags</p>
            </div>
          </div>

          {usedTags.length > 0 && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-small text-foreground-subtle mb-2">Mest brukte tags</p>
              <div className="space-y-2">
                {getTopTags(journalEntries, 3).map(({ tag, count }) => (
                  <div key={tag} className="flex items-center justify-between">
                    <Badge variant="secondary">{tag}</Badge>
                    <span className="text-small text-foreground-subtle">{count}x</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function getTopTags(entries: any[], limit: number) {
  const tagCounts: Record<string, number> = {}

  entries.forEach(entry => {
    entry.tags.forEach((tag: string) => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1
    })
  })

  return Object.entries(tagCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([tag, count]) => ({ tag, count }))
}
