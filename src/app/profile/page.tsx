'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, User, Target, TrendingDown, Scale, Utensils, Trophy, Focus, Plus, X, Check, Activity, Ruler } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useHealthData } from '@/providers/health-data-provider'
import { LineChartComponent } from '@/components/charts/line-chart'
import { cn } from '@/lib/utils'

const activityLevels = [
  { value: 'sedentary', label: 'Sedentary', desc: 'Little to no exercise' },
  { value: 'light', label: 'Light', desc: '1-3 days/week' },
  { value: 'moderate', label: 'Moderate', desc: '3-5 days/week' },
  { value: 'active', label: 'Active', desc: '6-7 days/week' },
  { value: 'very-active', label: 'Very Active', desc: 'Intense daily' },
]

const genderOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say' },
]

const timeRanges = [
  { value: 7, label: '1 week' },
  { value: 14, label: '2 weeks' },
  { value: 30, label: '1 month' },
  { value: 90, label: '3 months' },
  { value: 180, label: '6 months' },
]

export default function ProfilePage() {
  const { profile, updateProfile, weightEntries, addWeightEntry } = useHealthData()
  const [editingWeight, setEditingWeight] = useState(false)
  const [newWeight, setNewWeight] = useState('')
  const [newCalories, setNewCalories] = useState('')
  const [newChallenge, setNewChallenge] = useState('')
  const [newFocus, setNewFocus] = useState('')
  const [weightTimeRange, setWeightTimeRange] = useState(30)
  const [activeTab, setActiveTab] = useState<'overview' | 'personal' | 'goals' | 'weight'>('overview')

  // Calculate progress
  const weightProgress = profile.goalWeight < profile.currentWeight
    ? Math.max(0, 100 - ((profile.currentWeight - profile.goalWeight) / (profile.currentWeight * 0.1)) * 100)
    : 100

  // Calculate BMI
  const bmi = profile.height > 0
    ? Math.round((profile.currentWeight / Math.pow(profile.height / 100, 2)) * 10) / 10
    : 0

  const getBmiCategory = () => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-accent-yellow' }
    if (bmi < 25) return { label: 'Normal', color: 'text-accent-green' }
    if (bmi < 30) return { label: 'Overweight', color: 'text-accent-yellow' }
    return { label: 'Obese', color: 'text-accent-red' }
  }

  // Prepare weight chart data based on selected time range
  const weightChartData = weightEntries
    .slice(-weightTimeRange)
    .map(e => ({
      date: e.date,
      value: e.weight,
    }))

  // Calculate weight change
  const weightChange = weightChartData.length > 1
    ? Math.round((weightChartData[weightChartData.length - 1].value - weightChartData[0].value) * 10) / 10
    : 0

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
          <h1 className="text-page-header">Profile</h1>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'personal', label: 'Personal Info' },
          { id: 'goals', label: 'Goals' },
          { id: 'weight', label: 'Weight History' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
              activeTab === tab.id
                ? 'bg-foreground text-background'
                : 'bg-background-muted text-foreground-muted hover:text-foreground'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <Scale className="h-5 w-5 mx-auto text-foreground-subtle mb-2" />
                <p className="text-lg font-semibold">{profile.currentWeight} kg</p>
                <p className="text-small text-foreground-subtle">Current weight</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <Target className="h-5 w-5 mx-auto text-accent-green mb-2" />
                <p className="text-lg font-semibold">{profile.goalWeight} kg</p>
                <p className="text-small text-foreground-subtle">Goal weight</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <Ruler className="h-5 w-5 mx-auto text-foreground-subtle mb-2" />
                <p className="text-lg font-semibold">{profile.height} cm</p>
                <p className="text-small text-foreground-subtle">Height</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <Activity className="h-5 w-5 mx-auto text-foreground-subtle mb-2" />
                <p className={cn('text-lg font-semibold', getBmiCategory().color)}>{bmi}</p>
                <p className="text-small text-foreground-subtle">BMI ({getBmiCategory().label})</p>
              </CardContent>
            </Card>
          </div>

          {/* Log weight */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle>Log Today</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setEditingWeight(!editingWeight)}>
                  {editingWeight ? 'Cancel' : 'Log'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {editingWeight ? (
                <div className="flex gap-2 p-3 bg-background-muted rounded-xl">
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
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-background-muted rounded-xl">
                    <p className="text-small text-foreground-subtle">Weight</p>
                    <p className="text-lg font-semibold">{profile.currentWeight} kg</p>
                  </div>
                  <div className="text-center p-3 bg-background-muted rounded-xl">
                    <p className="text-small text-foreground-subtle">Calories</p>
                    <p className="text-lg font-semibold">{profile.currentCalories}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 2026 Challenges preview */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-accent-yellow" />
                  <CardTitle>2026 Challenges</CardTitle>
                </div>
                <button onClick={() => setActiveTab('goals')} className="text-small text-accent-green hover:underline">
                  Edit
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {profile.challenges.slice(0, 3).map((challenge, i) => (
                  <Badge key={i} variant="secondary" className="py-1.5 px-3">
                    {challenge}
                  </Badge>
                ))}
                {profile.challenges.length > 3 && (
                  <Badge variant="secondary" className="py-1.5 px-3">
                    +{profile.challenges.length - 3} more
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Personal Info Tab */}
      {activeTab === 'personal' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-small text-foreground-subtle">Name</label>
                <Input
                  placeholder="Your name"
                  value={profile.name}
                  onChange={(e) => updateProfile({ name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-small text-foreground-subtle">Email</label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={profile.email || ''}
                  onChange={(e) => updateProfile({ email: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-small text-foreground-subtle">Date of Birth</label>
                <Input
                  type="date"
                  value={profile.dateOfBirth || ''}
                  onChange={(e) => updateProfile({ dateOfBirth: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-small text-foreground-subtle">Gender</label>
                <div className="flex flex-wrap gap-2">
                  {genderOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => updateProfile({ gender: option.value as typeof profile.gender })}
                      className={cn(
                        'px-3 py-2 rounded-lg text-small font-medium transition-colors',
                        profile.gender === option.value
                          ? 'bg-foreground text-background'
                          : 'bg-background-muted text-foreground-muted hover:text-foreground'
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-small text-foreground-subtle">Height (cm)</label>
                  <Input
                    type="number"
                    value={profile.height}
                    onChange={(e) => updateProfile({ height: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-small text-foreground-subtle">Current Weight (kg)</label>
                  <Input
                    type="number"
                    value={profile.currentWeight}
                    onChange={(e) => updateProfile({ currentWeight: parseFloat(e.target.value) || 0 })}
                    step="0.1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activity Level</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {activityLevels.map((level) => (
                  <button
                    key={level.value}
                    onClick={() => updateProfile({ activityLevel: level.value as typeof profile.activityLevel })}
                    className={cn(
                      'w-full flex items-center justify-between p-3 rounded-xl transition-colors text-left',
                      profile.activityLevel === level.value
                        ? 'bg-accent-greenMuted border border-accent-green/30'
                        : 'bg-background-muted hover:bg-background-subtle'
                    )}
                  >
                    <div>
                      <p className="text-sm font-medium">{level.label}</p>
                      <p className="text-small text-foreground-subtle">{level.desc}</p>
                    </div>
                    {profile.activityLevel === level.value && (
                      <Check className="h-4 w-4 text-accent-green" />
                    )}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Daily Goals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-small text-foreground-subtle">Daily Step Goal</label>
                <Input
                  type="number"
                  value={profile.dailyStepGoal}
                  onChange={(e) => updateProfile({ dailyStepGoal: parseInt(e.target.value) || 0 })}
                  step="1000"
                />
              </div>
              <div className="space-y-2">
                <label className="text-small text-foreground-subtle">Weekly Workout Goal</label>
                <div className="flex gap-2">
                  {[2, 3, 4, 5, 6, 7].map((n) => (
                    <button
                      key={n}
                      onClick={() => updateProfile({ weeklyWorkoutGoal: n })}
                      className={cn(
                        'flex-1 py-2 rounded-lg text-sm font-medium transition-colors',
                        profile.weeklyWorkoutGoal === n
                          ? 'bg-accent-greenMuted text-accent-green'
                          : 'bg-background-muted text-foreground-muted'
                      )}
                    >
                      {n}x
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preferences</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <label className="text-small text-foreground-subtle">Units</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateProfile({ units: 'metric' })}
                    className={cn(
                      'flex-1 py-2 rounded-lg text-sm font-medium transition-colors',
                      profile.units === 'metric'
                        ? 'bg-foreground text-background'
                        : 'bg-background-muted text-foreground-muted'
                    )}
                  >
                    Metric (kg, cm)
                  </button>
                  <button
                    onClick={() => updateProfile({ units: 'imperial' })}
                    className={cn(
                      'flex-1 py-2 rounded-lg text-sm font-medium transition-colors',
                      profile.units === 'imperial'
                        ? 'bg-foreground text-background'
                        : 'bg-background-muted text-foreground-muted'
                    )}
                  >
                    Imperial (lb, ft)
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Goals Tab */}
      {activeTab === 'goals' && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-foreground-subtle" />
                <CardTitle>Body Goals</CardTitle>
              </div>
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
                  <label className="text-small text-foreground-subtle">Daily Calorie Target</label>
                  <Input
                    type="number"
                    value={profile.goalCalories}
                    onChange={(e) => updateProfile({ goalCalories: parseInt(e.target.value) || 0 })}
                    step="50"
                  />
                </div>
              </div>

              {/* Progress */}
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
                  <Badge key={i} variant="secondary" className="flex items-center gap-1.5 py-1.5 px-3">
                    {challenge}
                    <button onClick={() => handleRemoveChallenge(i)} className="ml-1 text-foreground-subtle hover:text-foreground">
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
                  <div key={i} className="flex items-center justify-between p-3 bg-background-muted rounded-xl">
                    <span className="text-sm">{focus}</span>
                    <button onClick={() => handleRemoveFocus(i)} className="text-foreground-subtle hover:text-foreground">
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
        </div>
      )}

      {/* Weight History Tab */}
      {activeTab === 'weight' && (
        <div className="space-y-6">
          {/* Time range selector */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {timeRanges.map((range) => (
              <button
                key={range.value}
                onClick={() => setWeightTimeRange(range.value)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-small font-medium transition-colors whitespace-nowrap',
                  weightTimeRange === range.value
                    ? 'bg-foreground text-background'
                    : 'bg-background-muted text-foreground-muted hover:text-foreground'
                )}
              >
                {range.label}
              </button>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-small text-foreground-subtle">Start</p>
                <p className="text-lg font-semibold">
                  {weightChartData.length > 0 ? weightChartData[0].value : '—'} kg
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-small text-foreground-subtle">Current</p>
                <p className="text-lg font-semibold">{profile.currentWeight} kg</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-small text-foreground-subtle">Change</p>
                <p className={cn(
                  'text-lg font-semibold',
                  weightChange < 0 ? 'text-accent-green' : weightChange > 0 ? 'text-accent-red' : ''
                )}>
                  {weightChange > 0 ? '+' : ''}{weightChange} kg
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Chart */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-foreground-subtle" />
                <CardTitle>Weight Trend</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {weightChartData.length > 0 ? (
                <LineChartComponent
                  data={weightChartData}
                  height={250}
                  color="#22C55E"
                  baseline={profile.goalWeight}
                  formatValue={(v) => `${v} kg`}
                />
              ) : (
                <div className="py-12 text-center text-foreground-subtle">
                  No weight data for this period
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent entries */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Recent Entries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {weightEntries.slice(-10).reverse().map((entry, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <span className="text-sm text-foreground-subtle">
                      {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-medium">{entry.weight} kg</span>
                      {entry.calories && (
                        <span className="text-small text-foreground-subtle">{entry.calories} kcal</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
