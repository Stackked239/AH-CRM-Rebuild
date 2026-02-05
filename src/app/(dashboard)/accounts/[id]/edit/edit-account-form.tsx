'use client'

import { useRouter } from 'next/navigation'
import { AccountForm } from '@/components/accounts/account-form'
import { updateAccountAction } from '../../actions'
import { Account } from '@/types/database'

interface EditAccountFormProps {
  account: Account
}

export function EditAccountForm({ account }: EditAccountFormProps) {
  const router = useRouter()

  const handleSubmit = async (data: Partial<Account>) => {
    const updated = await updateAccountAction(account.id, data)
    if (updated) {
      router.push(`/accounts/${account.id}`)
    }
  }

  return <AccountForm account={account} onSubmit={handleSubmit} />
}
