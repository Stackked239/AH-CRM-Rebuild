'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/layouts/sidebar'
import { Topbar } from '@/components/layouts/topbar'
import { AlertTicker } from '@/components/layouts/alert-ticker'
import { cn } from '@/lib/utils'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [tickerDismissed, setTickerDismissed] = useState(false)

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      {/* Alert Ticker - Spans full width at very top */}
      {!tickerDismissed && (
        <AlertTicker
          speed="normal"
          onDismiss={() => setTickerDismissed(true)}
        />
      )}

      {/* Main App Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Main Content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Topbar */}
          <Topbar />

          {/* Page Content */}
          <main className="flex-1 overflow-y-auto bg-[var(--color-background)] p-4 lg:p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
