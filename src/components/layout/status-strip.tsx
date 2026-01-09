'use client'

import { useHealthData } from '@/providers/health-data-provider'
import { statusEngine } from '@/lib/calculations'
import { cn } from '@/lib/utils'
import { AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react'
import type { StatusLevel } from '@/types'

const statusConfig: Record<StatusLevel, {
  icon: React.ComponentType<{ className?: string }>
  bgClass: string
  textClass: string
  iconClass: string
}> = {
  green: {
    icon: CheckCircle,
    bgClass: 'bg-accent-greenMuted',
    textClass: 'text-accent-green',
    iconClass: 'text-accent-green',
  },
  yellow: {
    icon: AlertTriangle,
    bgClass: 'bg-accent-yellowMuted',
    textClass: 'text-foreground',
    iconClass: 'text-accent-yellow',
  },
  red: {
    icon: AlertCircle,
    bgClass: 'bg-accent-redMuted',
    textClass: 'text-foreground',
    iconClass: 'text-accent-red',
  },
}

export function StatusStrip() {
  const { todayMetrics, baseline } = useHealthData()

  if (!todayMetrics) return null

  const status = statusEngine(todayMetrics, baseline)
  const config = statusConfig[status.level]
  const Icon = config.icon

  return (
    <div className={cn('rounded-card p-4', config.bgClass)}>
      <div className="flex items-start gap-3">
        <Icon className={cn('h-5 w-5 mt-0.5 shrink-0', config.iconClass)} />
        <div className="flex-1 min-w-0">
          <p className={cn('text-sm font-medium', config.textClass)}>
            {status.message}
          </p>
        </div>
      </div>
    </div>
  )
}
