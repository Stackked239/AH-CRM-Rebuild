'use client'

import { useRouter } from 'next/navigation'
import { OpportunityForm } from '@/components/opportunities/opportunity-form'
import { createOpportunityAction } from '../actions'
import { Opportunity } from '@/types/database'

export function NewOpportunityForm() {
  const router = useRouter()

  const handleSubmit = async (data: Partial<Opportunity>) => {
    const opportunity = await createOpportunityAction(data)
    if (opportunity) {
      router.push(`/opportunities/${opportunity.id}`)
    }
  }

  return <OpportunityForm onSubmit={handleSubmit} />
}
