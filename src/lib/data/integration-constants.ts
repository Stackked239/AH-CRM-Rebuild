import type { IntegrationName, IntegrationStatus } from '@/types/database'

export const INTEGRATION_DETAILS: Record<IntegrationName, {
  label: string
  description: string
  icon: string
  configFields: Array<{
    key: string
    label: string
    type: 'text' | 'password' | 'url'
    placeholder?: string
    required?: boolean
  }>
}> = {
  gmail: {
    label: 'Gmail',
    description: 'Sync emails and auto-log activities from Gmail',
    icon: 'Mail',
    configFields: [
      { key: 'client_id', label: 'Client ID', type: 'text', required: true },
      { key: 'client_secret', label: 'Client Secret', type: 'password', required: true },
    ],
  },
  ringcentral: {
    label: 'RingCentral',
    description: 'Log calls and SMS automatically from RingCentral',
    icon: 'Phone',
    configFields: [
      { key: 'client_id', label: 'Client ID', type: 'text', required: true },
      { key: 'client_secret', label: 'Client Secret', type: 'password', required: true },
      { key: 'server_url', label: 'Server URL', type: 'url', placeholder: 'https://platform.ringcentral.com' },
    ],
  },
  google_forms: {
    label: 'Google Forms',
    description: 'Create leads automatically from Google Forms submissions',
    icon: 'FileText',
    configFields: [
      { key: 'form_id', label: 'Form ID', type: 'text', required: true },
      { key: 'webhook_url', label: 'Webhook URL', type: 'url' },
    ],
  },
  typeform: {
    label: 'Typeform',
    description: 'Create leads automatically from Typeform submissions',
    icon: 'ClipboardList',
    configFields: [
      { key: 'form_id', label: 'Form ID', type: 'text', required: true },
      { key: 'api_key', label: 'API Key', type: 'password', required: true },
    ],
  },
  slack: {
    label: 'Slack',
    description: 'Send notifications to Slack channels',
    icon: 'MessageSquare',
    configFields: [
      { key: 'webhook_url', label: 'Webhook URL', type: 'url', required: true },
      { key: 'channel', label: 'Default Channel', type: 'text', placeholder: '#crm-notifications' },
    ],
  },
}

export function getStatusBadgeVariant(status: IntegrationStatus): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'connected':
      return 'default'
    case 'configured':
      return 'secondary'
    case 'error':
      return 'destructive'
    case 'not_configured':
    default:
      return 'outline'
  }
}

export function getStatusLabel(status: IntegrationStatus): string {
  switch (status) {
    case 'connected':
      return 'Connected'
    case 'configured':
      return 'Configured'
    case 'error':
      return 'Error'
    case 'not_configured':
    default:
      return 'Not Configured'
  }
}
