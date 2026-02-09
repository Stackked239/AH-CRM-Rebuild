import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getAllJobMaterials, MATERIAL_CATEGORIES, MATERIAL_UNITS } from '@/lib/data/job-materials'
import { MaterialsTable } from './materials-table'

export const metadata: Metadata = {
  title: 'Job Materials | Settings | AH CRM',
  description: 'Manage material catalog and pricing',
}

export default async function MaterialsSettingsPage() {
  const materials = await getAllJobMaterials(true) // Include inactive materials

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
            <h1 className="text-3xl font-bold tracking-tight">Job Materials</h1>
            <p className="text-muted-foreground">
              Manage material catalog and pricing
            </p>
          </div>
        </div>
      </div>

      <MaterialsTable
        materials={materials}
        categories={MATERIAL_CATEGORIES}
        units={MATERIAL_UNITS}
      />
    </div>
  )
}
