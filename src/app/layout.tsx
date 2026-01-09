import type { Metadata, Viewport } from 'next'
import { HealthDataProvider } from '@/providers/health-data-provider'
import { Header } from '@/components/layout/header'
import { BottomNav, SideNav } from '@/components/layout/navigation'
import { TooltipProvider } from '@/components/ui/tooltip'
import './globals.css'

export const metadata: Metadata = {
  title: 'Health + Life',
  description: 'Your daily overview of health and wellness',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Health + Life',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#FAFAF9',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <TooltipProvider>
          <HealthDataProvider>
            <div className="flex min-h-screen">
              {/* Desktop side navigation */}
              <SideNav />

              {/* Main content area */}
              <div className="flex-1 md:ml-64">
                <Header />
                <main className="mx-auto max-w-4xl px-4 pb-24 md:pb-8">
                  {children}
                </main>
              </div>

              {/* Mobile bottom navigation */}
              <BottomNav />
            </div>
          </HealthDataProvider>
        </TooltipProvider>
      </body>
    </html>
  )
}
