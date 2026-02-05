import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getBidSheet, getFullBidSheetData } from '@/lib/data/bid-sheets'
import { BidSheetEditor } from './bid-sheet-editor'

export const metadata: Metadata = {
  title: 'Edit Bid Sheet | AH CRM',
  description: 'Edit bid sheet details and pricing',
}

interface BidSheetPageProps {
  params: Promise<{ id: string }>
}

export default async function BidSheetPage({ params }: BidSheetPageProps) {
  const { id } = await params

  const bidSheetData = await getFullBidSheetData(id)

  if (!bidSheetData) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <BidSheetEditor initialData={bidSheetData} />
    </div>
  )
}
