'use server'

import { revalidatePath } from 'next/cache'
import {
  createJobMaterial,
  updateJobMaterial,
  deactivateJobMaterial as deactivateJobMaterialData,
  reactivateJobMaterial as reactivateJobMaterialData,
} from '@/lib/data/job-materials'
import type { JobMaterial, MaterialCategory, MaterialUnit } from '@/types/database'

export async function createJobMaterialAction(data: {
  category: MaterialCategory
  subcategory?: string | null
  item_name: string
  unit: MaterialUnit
  unit_cost: number
  vendor?: string | null
  notes?: string | null
  min_quantity?: number | null
}): Promise<JobMaterial | null> {
  const material = await createJobMaterial(data)
  if (material) {
    revalidatePath('/settings/materials')
  }
  return material
}

export async function updateJobMaterialAction(
  id: string,
  data: Partial<Pick<JobMaterial, 'category' | 'subcategory' | 'item_name' | 'unit' | 'unit_cost' | 'vendor' | 'notes' | 'min_quantity'>>
): Promise<JobMaterial | null> {
  const material = await updateJobMaterial(id, data)
  if (material) {
    revalidatePath('/settings/materials')
  }
  return material
}

export async function deactivateJobMaterialAction(id: string): Promise<boolean> {
  const success = await deactivateJobMaterialData(id)
  if (success) {
    revalidatePath('/settings/materials')
  }
  return success
}

export async function reactivateJobMaterialAction(id: string): Promise<boolean> {
  const success = await reactivateJobMaterialData(id)
  if (success) {
    revalidatePath('/settings/materials')
  }
  return success
}
