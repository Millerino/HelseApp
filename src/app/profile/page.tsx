'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, User, Target, TrendingDown, Scale, Utensils, Trophy, Focus, Plus, X, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useHealthData } from '@/providers/health-data-provider'
import { LineChartComponent } from '@/components/charts/line-chart'
import { cn } from '@/lib/utils'

export default function ProfilePage() {
  const { profile, updateProfile, weightEntries, addWeightEntry } = useHealthData()
  const [editingWeight, setEditingWeight] = useState(false)
  const [newWeight, setNewWeight] = useState('')
  const [newCalories, setNewCalories] = useState('')
  const [newChallenge, setNewChallenge] = useState('')
  const [newFocus, setNewFocus] = useState('')

  // Calculate progress
  const weightProgress = profile.goalWeight < profile.currentWeight
    ? ((profile.currentWeight - profile.goalWeight) / (profile.currentWeight - profile.goalWeight + 5)) * 100
    : 100

  const calorieProgress = ((profile.goalCalories - Math.abs(profile.currentCalories - profile.goalCalories)) / profile.goalCalories) * 100

  // Prepare weight chart data
  const weightChartData = weightEntries.slice(-14).map(e => ({
    date: e.date,
    value: e.weight,
  }))

  const handleAddWeight = () => {
    if (newWeight) {
      const weight = parseFloat(newWeight)
      if (!isNaN(weight)) {
        const today = new Date().toISOString().split('T')[0]
        addWeightEntry({
          date: today,
          weight,
          calories: newCalories ? parseInt(newCalories) : undefined,
        })
        updateProfile({ currentWeight: weight })
        if (newCalories) {
          updateProfile({ currentCalories: parseInt(newCalories) })
        }
        setNewWeight('')
        setNewCalories('')
        setEditingWeight(false)
      }
    }
  }

  const handleAddChallenge = () => {
    if (newChallenge.trim()) {
      updateProfile({ challenges: [...profile.challenges, newChallenge.trim()] })
      setNewChallenge('')
    }
  }

  const handleRemoveChallenge = (index: number) => {
    updateProfile({ challenges: profile.challenges.filter((_, i) => i !== index) })
  }

  const handleAddFocus = () => {
    if (newFocus.trim()) {
      updateProfile({ focusAreas: [...profile.focusAreas, newFocus.trim()] })
      setNewFocus('')
    }
  }

  const handleRemoveFocus = (index: number) => {
    updateProfile({ focusAreas: profile.focusAreas.filter((_, i) => i !== index) })
  }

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
          <User className="h-5 w-5 text-foreground-subtle" />
          <h1 className="text-page-header">Profile & Goals</h1>
        </div>
      </div>

      {/* Weight & Calories Goals */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-foreground-subtle" />
            <CardTitle>Body Goals</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Weight section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-accent-green" />
                <span className="text-sm font-medium">Weight</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditingWeight(!editingWeight)}
              >
                {editingWeight ? 'Cancel' : 'Log'}
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-background-muted rounded-xl">
                <p className="text-small text-foreground-subtle">Current</p>
                <p className="text-xl font-semibold text-foreground">{profile.currentWeight} kg</p>
              </div>
              <div className="text-center p-3 bg-accent-greenMuted rounded-xl">
                <p className="text-small text-accent-green">Goal</p>
                <p className="text-xl font-semibold text-accent-green">{profile.goalWeight} kg</p>
              </div>
            </div>

            {editingWeight && (
              <div className="flex gap-2 p-3 bg-background-subtle rounded-xl">
                <Input
                  type="number"
                  placeholder="Weight (kg)"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  className="flex-1"
                  step="0.1"
                />
                <Input
                  type="number"
                  placeholder="Calories"
                  value={newCalories}
                  onChange={(e) => setNewCalories(e.target.value)}
                  className="flex-1"
                />
                <Button size="icon" onClick={handleAddWeight}>
                  <Check className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Progress bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-small text-foreground-subtle">
                <span>Progress to goal</span>
                <span>{(profile.currentWeight - profile.goalWeight).toFixed(1)} kg to go</span>
              </div>
              <div className="h-2 bg-background-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent-green rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, weightProgress)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-border" />

          {/* Calories section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Utensils className="h-4 w-4 text-accent-yellow" />
              <span className="text-sm font-medium">Daily Calories</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-background-muted rounded-xl">
                <p className="text-small text-foreground-subtle">Average</p>
                <p className="text-xl font-semibold text-foreground">{profile.currentCalories}</p>
              </div>
              <div className="text-center p-3 bg-accent-yellowMuted rounded-xl">
                <p className="text-small text-accent-yellow">Target</p>
                <p className="text-xl font-semibold text-accent-yellow">{profile.goalCalories}</p>
              </div>
            </div>

            {/* Calorie difference */}
            <p className={cn(
              'text-sm text-center',
              profile.currentCalories > profile.goalCalories ? 'text-accent-red' : 'text-accent-green'
            )}>
              {profile.currentCalories > profile.goalCalories
                ? `${profile.currentCalories - profile.goalCalories} kcal over target`
                : `${profile.goalCalories - profile.currentCalories} kcal under target`}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Weight Trend Chart */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <TrendingDown className="h-4 w-4 text-foreground-subtle" />
            <CardTitle>Weight Trend (14 days)</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <LineChartComponent
            data={weightChartData}
            height={180}
            color="#22C55E"
            baseline={profile.goalWeight}
            formatValue={(v) => `${v} kg`}
          />
        </CardContent>
      </Card>

      {/* 2026 Challenges */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-accent-yellow" />
            <CardTitle>2026 Challenges</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {profile.challenges.map((challenge, i) => (
              <Badge
                key={i}
                variant="secondary"
                className="flex items-center gap-1.5 py-1.5 px-3"
              >
                {challenge}
                <button
                  onClick={() => handleRemoveChallenge(i)}
                  className="ml-1 text-foreground-subtle hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Add a challenge..."
              value={newChallenge}
              onChange={(e) => setNewChallenge(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddChallenge()}
              className="flex-1"
            />
            <Button size="icon" variant="secondary" onClick={handleAddChallenge}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Focus Areas */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Focus className="h-4 w-4 text-accent-blue" />
            <CardTitle>Focus Areas</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            {profile.focusAreas.map((focus, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 bg-background-muted rounded-xl"
              >
                <span className="text-sm">{focus}</span>
                <button
                  onClick={() => handleRemoveFocus(i)}
                  className="text-foreground-subtle hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Add focus area..."
              value={newFocus}
              onChange={(e) => setNewFocus(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddFocus()}
              className="flex-1"
            />
            <Button size="icon" variant="secondary" onClick={handleAddFocus}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Edit Goals Card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Edit Goals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-small text-foreground-subtle">Goal Weight (kg)</label>
              <Input
                type="number"
                value={profile.goalWeight}
                onChange={(e) => updateProfile({ goalWeight: parseFloat(e.target.value) || 0 })}
                step="0.5"
              />
            </div>
            <div className="space-y-2">
              <label className="text-small text-foreground-subtle">Goal Calories</label>
              <Input
                type="number"
                value={profile.goalCalories}
                onChange={(e) => updateProfile({ goalCalories: parseInt(e.target.value) || 0 })}
                step="50"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
