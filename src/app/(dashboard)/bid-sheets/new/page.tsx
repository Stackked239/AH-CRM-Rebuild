import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NewBidSheetForm } from './new-bid-sheet-form'
import { getOpportunities } from '@/lib/data/opportunities'

export const metadata: Metadata = {
  title: 'New Bid Sheet | AH CRM',
  description: 'Create a new bid sheet',
}

export default async function NewBidSheetPage() {
  const opportunities = await getOpportunities()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/bid-sheets">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Bid Sheet</h1>
          <p className="text-muted-foreground">
            Create a new bid sheet for an opportunity
          </p>
        </div>
      </div>

      <NewBidSheetForm opportunities={opportunities} />
    </div>
  )
}
