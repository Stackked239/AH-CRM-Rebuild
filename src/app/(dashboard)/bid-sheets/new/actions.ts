'use server'

import { revalidatePath } from 'next/cache'
import { createBidSheet } from '@/lib/data/bid-sheets'
import type { BidSheet } from '@/types/database'

export async function createBidSheetAction(opportunityId: string): Promise<BidSheet | null> {
  const bidSheet = await createBidSheet(opportunityId)

  if (bidSheet) {
    revalidatePath('/bid-sheets')
    revalidatePath(`/opportunities/${opportunityId}`)
  }

  return bidSheet
}
