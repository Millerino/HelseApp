'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Moon, Heart, Activity, Calendar, BookOpen, Settings, User } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  icon: React.ComponentType<{ className?: string }>
  label: string
}

const navItems: NavItem[] = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/sleep', icon: Moon, label: 'Sleep' },
  { href: '/recovery', icon: Heart, label: 'Recovery' },
  { href: '/activity', icon: Activity, label: 'Activity' },
  { href: '/calendar', icon: Calendar, label: 'Calendar' },
  { href: '/log', icon: BookOpen, label: 'Log' },
]

const secondaryNavItems: NavItem[] = [
  { href: '/profile', icon: User, label: 'Profile' },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-around px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-button px-3 py-2 transition-colors',
                isActive
                  ? 'text-foreground'
                  : 'text-foreground-subtle hover:text-foreground-muted'
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export function SideNav() {
  const pathname = usePathname()

  return (
    <nav className="hidden md:fixed md:left-0 md:top-0 md:flex md:h-screen md:w-64 md:flex-col md:border-r md:border-border md:bg-background">
      <div className="flex h-16 items-center px-6">
        <Link href="/" className="flex items-center gap-2">
          <Heart className="h-6 w-6 text-accent-green" />
          <span className="text-lg font-semibold text-foreground">Health + Life</span>
        </Link>
      </div>

      <div className="flex flex-1 flex-col gap-1 px-3 py-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-button px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-background-muted text-foreground'
                  : 'text-foreground-muted hover:bg-background-muted hover:text-foreground'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          )
        })}
      </div>

      <div className="border-t border-border p-3 space-y-1">
        {secondaryNavItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-button px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-background-muted text-foreground'
                  : 'text-foreground-muted hover:bg-background-muted hover:text-foreground'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          )
        })}
        <Link
          href="/settings"
          className={cn(
            'flex items-center gap-3 rounded-button px-3 py-2.5 text-sm font-medium transition-colors',
            pathname === '/settings'
              ? 'bg-background-muted text-foreground'
              : 'text-foreground-muted hover:bg-background-muted hover:text-foreground'
          )}
        >
          <Settings className="h-5 w-5" />
          Settings
        </Link>
      </div>
    </nav>
  )
}
