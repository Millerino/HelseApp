'use client'

import { ArrowLeft, Settings, GripVertical, RotateCcw } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { useSettingsStore, AVAILABLE_FAVORITE_METRICS } from '@/store/settings-store'
import type { CardId } from '@/types'
import { cn } from '@/lib/utils'

const cardLabels: Record<CardId, string> = {
  sleep: 'Søvn',
  hrv: 'HRV',
  restingHr: 'Hvilepuls',
  activity: 'Aktivitet',
  calendar: 'Kalender',
  log: 'Logg',
}

export default function SettingsPage() {
  const {
    cardOrder,
    disabledCards,
    favoriteMetrics,
    theme,
    toggleCard,
    isCardEnabled,
    toggleFavoriteMetric,
    isFavoriteMetric,
    resetSettings,
  } = useSettingsStore()

  return (
    <div className="space-y-6 py-4 animate-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/">
          <Button variant="ghost" size="icon-sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-foreground-subtle" />
          <h1 className="text-page-header">Innstillinger</h1>
        </div>
      </div>

      {/* Card visibility */}
      <Card>
        <CardHeader>
          <CardTitle>Dashboardkort</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-small text-foreground-subtle mb-4">
            Velg hvilke kort som vises på dashboardet. Dra for å endre rekkefølge.
          </p>

          <div className="space-y-3">
            {cardOrder.map((cardId) => (
              <div
                key={cardId}
                className="flex items-center justify-between py-2 px-3 rounded-button bg-background-muted"
              >
                <div className="flex items-center gap-3">
                  <GripVertical className="h-4 w-4 text-foreground-subtle cursor-grab" />
                  <span className="text-sm font-medium">{cardLabels[cardId]}</span>
                </div>
                <Switch
                  checked={isCardEnabled(cardId)}
                  onCheckedChange={() => toggleCard(cardId)}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Favorite metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Favorittmetrics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-small text-foreground-subtle mb-4">
            Velg opptil 3 metrics som vises som hurtigvisning på dashboardet.
          </p>

          <div className="flex flex-wrap gap-2">
            {AVAILABLE_FAVORITE_METRICS.map((metric) => (
              <Badge
                key={metric.id}
                variant={isFavoriteMetric(metric.id) ? 'default' : 'outline'}
                className={cn(
                  'cursor-pointer transition-colors',
                  isFavoriteMetric(metric.id) && 'bg-foreground text-background'
                )}
                onClick={() => toggleFavoriteMetric(metric.id)}
              >
                {metric.label}
                {metric.unit && (
                  <span className="ml-1 opacity-70">({metric.unit})</span>
                )}
              </Badge>
            ))}
          </div>

          <p className="text-small text-foreground-subtle mt-3">
            {favoriteMetrics.length}/3 valgt
          </p>
        </CardContent>
      </Card>

      {/* Theme */}
      <Card>
        <CardHeader>
          <CardTitle>Utseende</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Mørk modus</p>
              <p className="text-small text-foreground-subtle">Kommer snart</p>
            </div>
            <Switch disabled checked={theme === 'dark'} />
          </div>
        </CardContent>
      </Card>

      {/* Data providers */}
      <Card>
        <CardHeader>
          <CardTitle>Datakilder</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-button bg-background-muted flex items-center justify-center">
                  <span className="text-lg">🍎</span>
                </div>
                <div>
                  <p className="text-sm font-medium">Apple Health</p>
                  <p className="text-small text-foreground-subtle">Ikke tilkoblet</p>
                </div>
              </div>
              <Button variant="outline" size="sm" disabled>
                Koble til
              </Button>
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-button bg-background-muted flex items-center justify-center">
                  <span className="text-lg">💚</span>
                </div>
                <div>
                  <p className="text-sm font-medium">Google Fit</p>
                  <p className="text-small text-foreground-subtle">Ikke tilkoblet</p>
                </div>
              </div>
              <Button variant="outline" size="sm" disabled>
                Koble til
              </Button>
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-button bg-background-muted flex items-center justify-center">
                  <span className="text-lg">⌚</span>
                </div>
                <div>
                  <p className="text-sm font-medium">Oura Ring</p>
                  <p className="text-small text-foreground-subtle">Ikke tilkoblet</p>
                </div>
              </div>
              <Button variant="outline" size="sm" disabled>
                Koble til
              </Button>
            </div>
          </div>

          <p className="text-small text-foreground-subtle mt-4 text-center">
            Integrasjoner med helseapper kommer snart.
          </p>
        </CardContent>
      </Card>

      {/* Reset */}
      <Card>
        <CardHeader>
          <CardTitle>Tilbakestill</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-small text-foreground-subtle mb-4">
            Tilbakestill alle innstillinger til standardverdier.
          </p>

          <Button variant="outline" onClick={resetSettings} className="w-full">
            <RotateCcw className="h-4 w-4 mr-2" />
            Tilbakestill innstillinger
          </Button>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardContent className="py-6 text-center">
          <p className="text-sm font-medium text-foreground">Helse + Liv</p>
          <p className="text-small text-foreground-subtle mt-1">Versjon 0.1.0 MVP</p>
          <p className="text-small text-foreground-subtle mt-4">
            En minimalistisk helseapp for daglig oversikt over søvn, restitusjon og aktivitet.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
