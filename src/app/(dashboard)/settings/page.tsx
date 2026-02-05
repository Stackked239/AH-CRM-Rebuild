import { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Users,
  Plug,
  Settings as SettingsIcon,
  DollarSign,
  Package,
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Settings | AH CRM',
  description: 'System settings and configuration',
}

const settingsSections = [
  {
    title: 'User Management',
    description: 'Manage users, roles, and permissions',
    icon: Users,
    href: '/settings/users',
  },
  {
    title: 'Integrations',
    description: 'Configure external service connections',
    icon: Plug,
    href: '/settings/integrations',
  },
  {
    title: 'Financial Rates',
    description: 'Default rates for bid sheet calculations',
    icon: DollarSign,
    href: '/settings/financials',
  },
  {
    title: 'Job Materials',
    description: 'Manage material catalog and pricing',
    icon: Package,
    href: '/settings/materials',
  },
  {
    title: 'System Settings',
    description: 'Pipeline stages, lead sources, and more',
    icon: SettingsIcon,
    href: '/settings/system',
  },
]

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your CRM configuration
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {settingsSections.map((section) => {
          const Icon = section.icon
          return (
            <Link key={section.title} href={section.href}>
              <Card className="cursor-pointer hover:shadow-md transition-shadow h-full">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Icon className="h-5 w-5 text-primary" />
                    {section.title}
                  </CardTitle>
                  <CardDescription>{section.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
