'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Building2,
  Target,
  FileSpreadsheet,
  FolderKanban,
  Calendar,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface SidebarProps {
  isCollapsed: boolean
  onToggle: () => void
}

const navItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Contacts',
    href: '/contacts',
    icon: Users,
  },
  {
    title: 'Accounts',
    href: '/accounts',
    icon: Building2,
  },
  {
    title: 'Opportunities',
    href: '/opportunities',
    icon: Target,
  },
  {
    title: 'Bid Sheets',
    href: '/bid-sheets',
    icon: FileSpreadsheet,
  },
  {
    title: 'Projects',
    href: '/projects',
    icon: FolderKanban,
  },
  {
    title: 'Calendar',
    href: '/calendar',
    icon: Calendar,
  },
  {
    title: 'Reports',
    href: '/reports',
    icon: BarChart3,
  },
]

const bottomNavItems = [
  {
    title: 'Settings',
    href: '/settings',
    icon: Settings,
  },
]

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const pathname = usePathname()

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'relative flex h-full flex-col bg-[var(--color-sidebar)] transition-all duration-300',
          isCollapsed ? 'w-16' : 'w-64'
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-[var(--color-sidebar-border)] px-4">
          {!isCollapsed && (
            <Link href="/dashboard" className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-foreground)] font-bold text-sm shadow-sm">
                AH
              </div>
              <span className="font-semibold text-[var(--color-sidebar-foreground)]">
                CRM
              </span>
            </Link>
          )}
          {isCollapsed && (
            <Link href="/dashboard" className="mx-auto">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-foreground)] font-bold text-sm shadow-sm">
                AH
              </div>
            </Link>
          )}
        </div>

        {/* Section Label */}
        {!isCollapsed && (
          <div className="px-4 pt-5 pb-2">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--color-sidebar-muted)]">
              Main Menu
            </span>
          </div>
        )}

        {/* Navigation */}
        <ScrollArea className="flex-1 py-2">
          <nav className="grid gap-1 px-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
              const Icon = item.icon

              if (isCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.href}
                        className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-lg mx-auto transition-all duration-200',
                          isActive
                            ? 'bg-[var(--color-accent)] text-[var(--color-accent-foreground)] shadow-md'
                            : 'text-[var(--color-sidebar-muted)] hover:bg-[var(--color-sidebar-hover)] hover:text-[var(--color-sidebar-foreground)]'
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="flex items-center gap-4 bg-[var(--color-sidebar)] border-[var(--color-sidebar-border)]">
                      <span className="text-[var(--color-sidebar-foreground)]">{item.title}</span>
                    </TooltipContent>
                  </Tooltip>
                )
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-[var(--color-accent)] text-[var(--color-accent-foreground)] shadow-md'
                      : 'text-[var(--color-sidebar-muted)] hover:bg-[var(--color-sidebar-hover)] hover:text-[var(--color-sidebar-foreground)]'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.title}</span>
                </Link>
              )
            })}
          </nav>
        </ScrollArea>

        {/* Bottom Section Label */}
        {!isCollapsed && (
          <div className="px-4 pt-4 pb-2 border-t border-[var(--color-sidebar-border)]">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--color-sidebar-muted)]">
              Admin
            </span>
          </div>
        )}

        {/* Bottom Navigation */}
        <div className={cn("py-3", isCollapsed && "border-t border-[var(--color-sidebar-border)]")}>
          <nav className="grid gap-1 px-2">
            {bottomNavItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
              const Icon = item.icon

              if (isCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.href}
                        className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-lg mx-auto transition-all duration-200',
                          isActive
                            ? 'bg-[var(--color-accent)] text-[var(--color-accent-foreground)] shadow-md'
                            : 'text-[var(--color-sidebar-muted)] hover:bg-[var(--color-sidebar-hover)] hover:text-[var(--color-sidebar-foreground)]'
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="bg-[var(--color-sidebar)] border-[var(--color-sidebar-border)]">
                      <span className="text-[var(--color-sidebar-foreground)]">{item.title}</span>
                    </TooltipContent>
                  </Tooltip>
                )
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-[var(--color-accent)] text-[var(--color-accent-foreground)] shadow-md'
                      : 'text-[var(--color-sidebar-muted)] hover:bg-[var(--color-sidebar-hover)] hover:text-[var(--color-sidebar-foreground)]'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.title}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Collapse Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute -right-3 top-20 z-10 h-6 w-6 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] shadow-md hover:bg-[var(--color-muted)]"
          onClick={onToggle}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4 text-[var(--color-muted-foreground)]" />
          ) : (
            <ChevronLeft className="h-4 w-4 text-[var(--color-muted-foreground)]" />
          )}
        </Button>
      </aside>
    </TooltipProvider>
  )
}
