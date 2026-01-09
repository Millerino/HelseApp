'use client'

import { useHealthData } from '@/providers/health-data-provider'
import { statusEngine } from '@/lib/calculations'
import { cn } from '@/lib/utils'
import { AlertCircle, CheckCircle, AlertTriangle, Sparkles } from 'lucide-react'
import type { StatusLevel } from '@/types'

const statusConfig: Record<StatusLevel, {
  icon: React.ComponentType<{ className?: string }>
  bgClass: string
  textClass: string
  iconClass: string
  glowClass: string
  greeting: string
}> = {
  green: {
    icon: CheckCircle,
    bgClass: 'bg-accent-greenMuted',
    textClass: 'text-accent-green',
    iconClass: 'text-accent-green',
    glowClass: 'glow-green',
    greeting: 'Looking good today',
  },
  yellow: {
    icon: AlertTriangle,
    bgClass: 'bg-accent-yellowMuted',
    textClass: 'text-foreground',
    iconClass: 'text-accent-yellow',
    glowClass: 'glow-yellow',
    greeting: 'Room for improvement',
  },
  red: {
    icon: AlertCircle,
    bgClass: 'bg-accent-redMuted',
    textClass: 'text-foreground',
    iconClass: 'text-accent-red',
    glowClass: 'glow-red',
    greeting: 'Take it easy today',
  },
}

export function StatusStrip() {
  const { todayMetrics, baseline } = useHealthData()

  if (!todayMetrics) return null

  const status = statusEngine(todayMetrics, baseline)
  const config = statusConfig[status.level]
  const Icon = config.icon

  // Get time-based greeting
  const hour = new Date().getHours()
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className={cn('rounded-card p-4 card-accent', config.bgClass, config.glowClass)}>
      <div className="flex items-start gap-3">
        <div className="relative">
          <Icon className={cn('h-5 w-5 mt-0.5 shrink-0', config.iconClass)} />
          {status.level === 'green' && (
            <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-accent-yellow opacity-60" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-small text-foreground-subtle mb-0.5">{timeGreeting}</p>
          <p className={cn('text-sm font-medium', config.textClass)}>
            {status.message}
          </p>
        </div>
      </div>
    </div>
  )
}
