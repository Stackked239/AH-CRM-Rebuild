'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Mail,
  Phone,
  FileText,
  ClipboardList,
  MessageSquare,
  Settings,
  RefreshCw,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'
import type { Integration, IntegrationName, IntegrationStatus } from '@/types/database'
import { INTEGRATION_DETAILS, getStatusBadgeVariant, getStatusLabel } from '@/lib/data/integration-constants'
import {
  updateIntegrationAction,
  toggleIntegrationAction,
  testIntegrationAction,
} from './actions'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Mail,
  Phone,
  FileText,
  ClipboardList,
  MessageSquare,
}

interface IntegrationsListProps {
  integrations: Integration[]
  integrationDetails: typeof INTEGRATION_DETAILS
}

export function IntegrationsList({ integrations, integrationDetails }: IntegrationsListProps) {
  const [configDialogOpen, setConfigDialogOpen] = useState(false)
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null)
  const [configValues, setConfigValues] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  const handleToggle = async (integration: Integration, enabled: boolean) => {
    try {
      await toggleIntegrationAction(integration.name, enabled)
    } catch (error) {
      console.error('Error toggling integration:', error)
    }
  }

  const openConfigDialog = (integration: Integration) => {
    setSelectedIntegration(integration)
    setConfigValues(integration.config as Record<string, string>)
    setTestResult(null)
    setConfigDialogOpen(true)
  }

  const handleSaveConfig = async () => {
    if (!selectedIntegration) return
    setIsLoading(true)
    try {
      await updateIntegrationAction(selectedIntegration.name, {
        config: configValues,
        status: 'configured',
      })
      setConfigDialogOpen(false)
    } catch (error) {
      console.error('Error saving config:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleTestConnection = async () => {
    if (!selectedIntegration) return
    setIsLoading(true)
    setTestResult(null)
    try {
      const result = await testIntegrationAction(selectedIntegration.name)
      setTestResult(result)
    } catch (error) {
      setTestResult({ success: false, message: 'Connection test failed' })
    } finally {
      setIsLoading(false)
    }
  }

  const getIcon = (iconName: string) => {
    const Icon = iconMap[iconName]
    return Icon ? <Icon className="h-5 w-5" /> : <Settings className="h-5 w-5" />
  }

  return (
    <div className="grid gap-4">
      {integrations.map((integration) => {
        const details = integrationDetails[integration.name]
        if (!details) return null

        return (
          <Card key={integration.id}>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    {getIcon(details.icon)}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{details.label}</CardTitle>
                    <CardDescription>{details.description}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant={getStatusBadgeVariant(integration.status)}>
                    {getStatusLabel(integration.status)}
                  </Badge>
                  <Switch
                    checked={integration.is_enabled}
                    onCheckedChange={(checked) => handleToggle(integration, checked)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {integration.last_sync_at ? (
                    <>Last synced: {new Date(integration.last_sync_at).toLocaleString()}</>
                  ) : (
                    <>Never synced</>
                  )}
                  {integration.status === 'error' && integration.error_message && (
                    <div className="flex items-center gap-1 text-destructive mt-1">
                      <AlertCircle className="h-3 w-3" />
                      {integration.error_message}
                    </div>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openConfigDialog(integration)}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Configure
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      })}

      {/* Configuration Dialog */}
      <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              Configure {selectedIntegration ? integrationDetails[selectedIntegration.name]?.label : ''}
            </DialogTitle>
            <DialogDescription>
              Enter the required credentials and settings for this integration.
            </DialogDescription>
          </DialogHeader>
          {selectedIntegration && (
            <div className="grid gap-4 py-4">
              {integrationDetails[selectedIntegration.name]?.configFields.map((field) => (
                <div key={field.key} className="grid gap-2">
                  <Label htmlFor={field.key}>
                    {field.label}
                    {field.required && <span className="text-destructive ml-1">*</span>}
                  </Label>
                  <Input
                    id={field.key}
                    type={field.type}
                    value={configValues[field.key] || ''}
                    onChange={(e) =>
                      setConfigValues({ ...configValues, [field.key]: e.target.value })
                    }
                    placeholder={field.placeholder}
                  />
                </div>
              ))}

              {testResult && (
                <div
                  className={`flex items-center gap-2 p-3 rounded-md ${
                    testResult.success
                      ? 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300'
                      : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
                  }`}
                >
                  {testResult.success ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  {testResult.message}
                </div>
              )}
            </div>
          )}
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={handleTestConnection}
              disabled={isLoading}
              className="w-full sm:w-auto"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Test Connection
            </Button>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button variant="outline" onClick={() => setConfigDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveConfig} disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Save Configuration'}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
