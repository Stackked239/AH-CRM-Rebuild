'use server'

import { revalidatePath } from 'next/cache'
import {
  updateFinancialDefaults,
  resetFinancialDefaults as resetFinancialDefaultsData,
  DEFAULT_FINANCIALS,
} from '@/lib/data/financial-defaults'

export async function updateFinancialDefaultsAction(
  updates: Partial<typeof DEFAULT_FINANCIALS>
) {
  const defaults = await updateFinancialDefaults(updates)
  revalidatePath('/settings/financials')
  return defaults
}

export async function resetFinancialDefaultsAction() {
  const defaults = await resetFinancialDefaultsData()
  revalidatePath('/settings/financials')
  return defaults
}
