import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getFullBidSheetData } from '@/lib/data/bid-sheets'
import { getJobMaterials, getBidSheetMaterials } from '@/lib/data/job-materials'
import { BidSheetEditor } from './bid-sheet-editor'
import type { MaterialLineItem } from './job-materials-tab'

export const metadata: Metadata = {
  title: 'Edit Bid Sheet | AH CRM',
  description: 'Edit bid sheet details and pricing',
}

interface BidSheetPageProps {
  params: Promise<{ id: string }>
}

export default async function BidSheetPage({ params }: BidSheetPageProps) {
  const { id } = await params

  // Fetch all data in parallel
  const [bidSheetData, availableMaterials, bidSheetMaterials] = await Promise.all([
    getFullBidSheetData(id),
    getJobMaterials(),
    getBidSheetMaterials(id),
  ])

  if (!bidSheetData) {
    notFound()
  }

  // Transform bid sheet materials to the format expected by the component
  const initialMaterials: MaterialLineItem[] = bidSheetMaterials.map((m) => ({
    id: m.id,
    job_material_id: m.job_material_id,
    job_material: m.job_material,
    quantity: m.quantity,
    unit_cost_override: m.unit_cost_override,
    notes: m.notes,
    row_number: m.row_number,
  }))

  return (
    <div className="space-y-6">
      <BidSheetEditor
        initialData={bidSheetData}
        initialMaterials={initialMaterials}
        availableMaterials={availableMaterials}
      />
    </div>
  )
}
