import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { getOpportunity } from '@/lib/data/opportunities'
import { EditOpportunityForm } from './edit-opportunity-form'

interface EditOpportunityPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: EditOpportunityPageProps): Promise<Metadata> {
  const { id } = await params
  const opportunity = await getOpportunity(id)

  return {
    title: opportunity ? `Edit ${opportunity.name} | AH CRM` : 'Opportunity Not Found',
    description: opportunity ? `Edit opportunity details for ${opportunity.name}` : 'Opportunity not found',
  }
}

export default async function EditOpportunityPage({ params }: EditOpportunityPageProps) {
  const { id } = await params
  const opportunity = await getOpportunity(id)

  if (!opportunity) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/opportunities/${opportunity.id}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Opportunity</h1>
          <p className="text-muted-foreground">
            Update {opportunity.name}
          </p>
        </div>
      </div>

      <EditOpportunityForm opportunity={opportunity} />
    </div>
  )
}
