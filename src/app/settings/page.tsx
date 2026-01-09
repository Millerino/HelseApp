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
  sleep: 'Sleep',
  hrv: 'HRV',
  restingHr: 'Resting HR',
  activity: 'Activity',
  calendar: 'Calendar',
  log: 'Log',
  dayPlan: 'Training Schedule',
  mood: 'Mood',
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
          <h1 className="text-page-header">Settings</h1>
        </div>
      </div>

      {/* Card visibility */}
      <Card>
        <CardHeader>
          <CardTitle>Dashboard cards</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-small text-foreground-subtle mb-4">
            Select which cards to display on the dashboard. Drag to change order.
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
          <CardTitle>Favorite metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-small text-foreground-subtle mb-4">
            Select up to 3 metrics to display as quick view on the dashboard.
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
            {favoriteMetrics.length}/3 selected
          </p>
        </CardContent>
      </Card>

      {/* Theme */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Dark mode</p>
              <p className="text-small text-foreground-subtle">Coming soon</p>
            </div>
            <Switch disabled checked={theme === 'dark'} />
          </div>
        </CardContent>
      </Card>

      {/* Data providers */}
      <Card>
        <CardHeader>
          <CardTitle>Data sources</CardTitle>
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
                  <p className="text-small text-foreground-subtle">Not connected</p>
                </div>
              </div>
              <Button variant="outline" size="sm" disabled>
                Connect
              </Button>
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-button bg-background-muted flex items-center justify-center">
                  <span className="text-lg">💚</span>
                </div>
                <div>
                  <p className="text-sm font-medium">Google Fit</p>
                  <p className="text-small text-foreground-subtle">Not connected</p>
                </div>
              </div>
              <Button variant="outline" size="sm" disabled>
                Connect
              </Button>
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-button bg-background-muted flex items-center justify-center">
                  <span className="text-lg">⌚</span>
                </div>
                <div>
                  <p className="text-sm font-medium">Oura Ring</p>
                  <p className="text-small text-foreground-subtle">Not connected</p>
                </div>
              </div>
              <Button variant="outline" size="sm" disabled>
                Connect
              </Button>
            </div>
          </div>

          <p className="text-small text-foreground-subtle mt-4 text-center">
            Integrations with health apps coming soon.
          </p>
        </CardContent>
      </Card>

      {/* Reset */}
      <Card>
        <CardHeader>
          <CardTitle>Reset</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-small text-foreground-subtle mb-4">
            Reset all settings to default values.
          </p>

          <Button variant="outline" onClick={resetSettings} className="w-full">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset settings
          </Button>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardContent className="py-6 text-center">
          <p className="text-sm font-medium text-foreground">Helse + Liv</p>
          <p className="text-small text-foreground-subtle mt-1">Version 0.1.0 MVP</p>
          <p className="text-small text-foreground-subtle mt-4">
            A minimalist health app for daily overview of sleep, recovery, and activity.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
