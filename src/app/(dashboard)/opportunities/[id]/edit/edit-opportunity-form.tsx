'use client'

import { useRouter } from 'next/navigation'
import { OpportunityForm } from '@/components/opportunities/opportunity-form'
import { updateOpportunityAction } from '../../actions'
import { Opportunity } from '@/types/database'

interface EditOpportunityFormProps {
  opportunity: Opportunity
}

export function EditOpportunityForm({ opportunity }: EditOpportunityFormProps) {
  const router = useRouter()

  const handleSubmit = async (data: Partial<Opportunity>) => {
    const updated = await updateOpportunityAction(opportunity.id, data)
    if (updated) {
      router.push(`/opportunities/${opportunity.id}`)
    }
  }

  return <OpportunityForm opportunity={opportunity} onSubmit={handleSubmit} />
}
