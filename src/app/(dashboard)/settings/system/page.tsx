import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  getAllPipelineStages,
  getAllLeadSources,
  getAllActivityTypes,
  STAGE_COLORS,
} from '@/lib/data/system-settings'
import { SystemSettingsForm } from './system-settings-form'

export const metadata: Metadata = {
  title: 'System Settings | Settings | AH CRM',
  description: 'Pipeline stages, lead sources, and more',
}

export default async function SystemSettingsPage() {
  const [pipelineStages, leadSources, activityTypes] = await Promise.all([
    getAllPipelineStages(),
    getAllLeadSources(),
    getAllActivityTypes(),
  ])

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
            <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
            <p className="text-muted-foreground">
              Configure pipeline stages, lead sources, and activity types
            </p>
          </div>
        </div>
      </div>

      <SystemSettingsForm
        pipelineStages={pipelineStages}
        leadSources={leadSources}
        activityTypes={activityTypes}
        stageColors={STAGE_COLORS}
      />
    </div>
  )
}
