'use client'

import { useRouter } from 'next/navigation'
import { AccountForm } from '@/components/accounts/account-form'
import { createAccountAction } from '../actions'
import { Account } from '@/types/database'

export function NewAccountForm() {
  const router = useRouter()

  const handleSubmit = async (data: Partial<Account>) => {
    const account = await createAccountAction(data)
    if (account) {
      router.push(`/accounts/${account.id}`)
    }
  }

  return <AccountForm onSubmit={handleSubmit} />
}
