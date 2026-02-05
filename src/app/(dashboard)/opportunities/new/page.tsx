import { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { NewOpportunityForm } from './new-opportunity-form'

export const metadata: Metadata = {
  title: 'New Opportunity | AH CRM',
  description: 'Create a new sales opportunity',
}

export default function NewOpportunityPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/opportunities">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Opportunity</h1>
          <p className="text-muted-foreground">
            Create a new sales opportunity
          </p>
        </div>
      </div>

      <NewOpportunityForm />
    </div>
  )
}
