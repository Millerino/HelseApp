'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Settings, RefreshCw, User, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useHealthData } from '@/providers/health-data-provider'
import { formatDate, formatTime } from '@/lib/utils'

export function Header() {
  const { lastSyncTime, isSyncing, syncData } = useHealthData()
  const today = new Date()

  return (
    <header className="sticky top-0 z-40 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
        {/* Left: Date */}
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold text-foreground capitalize">
            {formatDate(today, { weekday: true })}
          </h1>
          <div className="flex items-center gap-2 text-small text-foreground-subtle">
            {isSyncing ? (
              <span className="flex items-center gap-1">
                <RefreshCw className="h-3 w-3 animate-spin" />
                Synkroniserer...
              </span>
            ) : lastSyncTime ? (
              <span className="flex items-center gap-1">
                <Check className="h-3 w-3 text-accent-green" />
                Synket {formatTime(lastSyncTime)}
              </span>
            ) : (
              <span>Ikke synket</span>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={syncData}
            disabled={isSyncing}
            title="Synkroniser data"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm">
                <User className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings className="mr-2 h-4 w-4" />
                  Innstillinger
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={syncData} disabled={isSyncing}>
                <RefreshCw className={`mr-2 h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                Synkroniser
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
