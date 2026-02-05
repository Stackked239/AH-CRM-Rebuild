'use server'

import { revalidatePath } from 'next/cache'
import { createAccount, updateAccount, deleteAccount as deleteAccountData } from '@/lib/data/accounts'
import { Account } from '@/types/database'

export async function createAccountAction(data: Partial<Account>): Promise<Account | null> {
  const account = await createAccount(data)
  if (account) {
    revalidatePath('/accounts')
  }
  return account
}

export async function updateAccountAction(id: string, data: Partial<Account>): Promise<Account | null> {
  const account = await updateAccount(id, data)
  if (account) {
    revalidatePath('/accounts')
    revalidatePath(`/accounts/${id}`)
  }
  return account
}

export async function deleteAccountAction(id: string): Promise<boolean> {
  const success = await deleteAccountData(id)
  if (success) {
    revalidatePath('/accounts')
  }
  return success
}
