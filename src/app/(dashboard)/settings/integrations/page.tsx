import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getIntegrations, INTEGRATION_DETAILS } from '@/lib/data/integrations'
import { IntegrationsList } from './integrations-list'

export const metadata: Metadata = {
  title: 'Integrations | Settings | AH CRM',
  description: 'Configure external service connections',
}

export default async function IntegrationsSettingsPage() {
  const integrations = await getIntegrations()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/settings">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Integrations</h1>
            <p className="text-muted-foreground">
              Configure external service connections
            </p>
          </div>
        </div>
      </div>

      <IntegrationsList
        integrations={integrations}
        integrationDetails={INTEGRATION_DETAILS}
      />
    </div>
  )
}
