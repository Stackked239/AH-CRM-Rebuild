'use client'

import { useRouter } from 'next/navigation'
import { OpportunityForm } from '@/components/opportunities/opportunity-form'
import { createOpportunityAction } from '../actions'
import { Opportunity, Account, Contact } from '@/types/database'

interface NewOpportunityFormProps {
  accounts: Account[]
  contacts: Contact[]
  defaultAccountId?: string
}

export function NewOpportunityForm({ accounts, contacts, defaultAccountId }: NewOpportunityFormProps) {
  const router = useRouter()

  const handleSubmit = async (data: Partial<Opportunity>) => {
    const opportunity = await createOpportunityAction(data)
    if (opportunity) {
      router.push(`/opportunities/${opportunity.id}`)
    }
  }

  const defaultOpportunity = defaultAccountId
    ? { account_id: defaultAccountId } as Opportunity
    : undefined

  return (
    <OpportunityForm
      opportunity={defaultOpportunity}
      accounts={accounts}
      contacts={contacts}
      onSubmit={handleSubmit}
    />
  )
}
