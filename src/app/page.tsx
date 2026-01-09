'use client'

import { StatusStrip } from '@/components/layout/status-strip'
import { FavoriteMetrics } from '@/components/layout/favorite-metrics'
import { CardGrid } from '@/components/dashboard/card-grid'

export default function DashboardPage() {
  return (
    <div className="space-y-6 py-4 animate-in">
      {/* Status strip - overall health status message */}
      <StatusStrip />

      {/* Favorite metrics pills */}
      <FavoriteMetrics />

      {/* Draggable card grid */}
      <CardGrid />
    </div>
  )
}
