import { createClient } from '@/lib/supabase/server'
import type { JobMaterial, BidSheetMaterial, MaterialCategory, MaterialUnit } from '@/types/database'

// Mock data for development mode
const mockJobMaterials: JobMaterial[] = [
  // LUMBER
  {
    id: '1',
    category: 'LUMBER',
    subcategory: 'Accoya',
    item_name: 'Accoya 4/4 S4S',
    unit: 'BF',
    unit_cost: 8.50,
    vendor: 'Pacific Woodtech',
    notes: null,
    min_quantity: 10,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    category: 'LUMBER',
    subcategory: 'Accoya',
    item_name: 'Accoya 5/4 S4S',
    unit: 'BF',
    unit_cost: 9.25,
    vendor: 'Pacific Woodtech',
    notes: null,
    min_quantity: 10,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    category: 'LUMBER',
    subcategory: 'Accoya',
    item_name: 'Accoya 6/4 S4S',
    unit: 'BF',
    unit_cost: 10.00,
    vendor: 'Pacific Woodtech',
    notes: null,
    min_quantity: 10,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '4',
    category: 'LUMBER',
    subcategory: 'Mahogany',
    item_name: 'Sapele Mahogany 4/4 S4S',
    unit: 'BF',
    unit_cost: 12.00,
    vendor: 'Hardwood Dist',
    notes: null,
    min_quantity: 20,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '5',
    category: 'LUMBER',
    subcategory: 'White Oak',
    item_name: 'White Oak 4/4 S4S',
    unit: 'BF',
    unit_cost: 7.50,
    vendor: 'Hardwood Dist',
    notes: null,
    min_quantity: 20,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  // MILLWORK
  {
    id: '6',
    category: 'MILLWORK',
    subcategory: 'Sash Parts',
    item_name: 'Sash Pulley',
    unit: 'EACH',
    unit_cost: 18.00,
    vendor: 'Van Dykes',
    notes: null,
    min_quantity: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '7',
    category: 'MILLWORK',
    subcategory: 'Sash Parts',
    item_name: 'Sash Cord (100ft)',
    unit: 'EACH',
    unit_cost: 45.00,
    vendor: 'Van Dykes',
    notes: null,
    min_quantity: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '8',
    category: 'MILLWORK',
    subcategory: 'Sash Parts',
    item_name: 'Cast Iron Weight 3lb',
    unit: 'EACH',
    unit_cost: 8.00,
    vendor: 'Van Dykes',
    notes: null,
    min_quantity: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  // WEATHERSTRIPPING
  {
    id: '9',
    category: 'WEATHERSTRIPPING',
    subcategory: 'Spring Bronze',
    item_name: 'Spring Bronze V-Strip 17ft',
    unit: 'EACH',
    unit_cost: 12.50,
    vendor: 'Resource Conservation',
    notes: null,
    min_quantity: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '10',
    category: 'WEATHERSTRIPPING',
    subcategory: 'Foam',
    item_name: 'Closed Cell Foam 3/8" x 1/2"',
    unit: 'LF',
    unit_cost: 0.35,
    vendor: 'Home Depot',
    notes: null,
    min_quantity: 100,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  // GLASS
  {
    id: '11',
    category: 'GLASS',
    subcategory: 'Single Pane',
    item_name: 'Single Strength Clear',
    unit: 'SF',
    unit_cost: 4.50,
    vendor: 'Local Glass',
    notes: null,
    min_quantity: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '12',
    category: 'GLASS',
    subcategory: 'Single Pane',
    item_name: 'Double Strength Clear',
    unit: 'SF',
    unit_cost: 5.25,
    vendor: 'Local Glass',
    notes: null,
    min_quantity: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '13',
    category: 'GLASS',
    subcategory: 'Restoration',
    item_name: 'Wavy/Seeded Restoration Glass',
    unit: 'SF',
    unit_cost: 28.00,
    vendor: 'Bendheim',
    notes: null,
    min_quantity: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  // SCREENING
  {
    id: '14',
    category: 'SCREENING',
    subcategory: 'Fiberglass',
    item_name: 'Fiberglass Screen 48" Wide',
    unit: 'LF',
    unit_cost: 1.25,
    vendor: 'Phifer',
    notes: null,
    min_quantity: 25,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '15',
    category: 'SCREENING',
    subcategory: 'Aluminum',
    item_name: 'Aluminum Screen 48" Wide',
    unit: 'LF',
    unit_cost: 1.75,
    vendor: 'Phifer',
    notes: null,
    min_quantity: 25,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  // SHEET GOODS
  {
    id: '16',
    category: 'SHEET GOODS',
    subcategory: 'Plywood',
    item_name: 'Birch Plywood 1/4" 4x8',
    unit: 'SHEET',
    unit_cost: 45.00,
    vendor: 'Home Depot',
    notes: null,
    min_quantity: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '17',
    category: 'SHEET GOODS',
    subcategory: 'Plywood',
    item_name: 'Baltic Birch 1/2" 5x5',
    unit: 'SHEET',
    unit_cost: 65.00,
    vendor: 'Woodcraft',
    notes: null,
    min_quantity: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  // SIDING
  {
    id: '18',
    category: 'SIDING',
    subcategory: 'Clapboard',
    item_name: 'Cedar Clapboard 1/2 x 6"',
    unit: 'LF',
    unit_cost: 3.50,
    vendor: 'Lumber Yard',
    notes: null,
    min_quantity: 100,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

const mockBidSheetMaterials: BidSheetMaterial[] = []

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

// ============================================
// JOB MATERIALS CATALOG
// ============================================

export async function getJobMaterials(): Promise<JobMaterial[]> {
  if (isDevMode) {
    return mockJobMaterials.filter(m => m.is_active)
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('job_materials')
    .select('*')
    .eq('is_active', true)
    .order('category', { ascending: true })
    .order('subcategory', { ascending: true })
    .order('item_name', { ascending: true })

  if (error) {
    console.error('Error fetching job materials:', error)
    return []
  }

  return data as JobMaterial[]
}

export async function getJobMaterialsByCategory(): Promise<Record<MaterialCategory, JobMaterial[]>> {
  const materials = await getJobMaterials()

  const grouped = materials.reduce((acc, material) => {
    if (!acc[material.category]) {
      acc[material.category] = []
    }
    acc[material.category].push(material)
    return acc
  }, {} as Record<MaterialCategory, JobMaterial[]>)

  return grouped
}

export async function getJobMaterial(id: string): Promise<JobMaterial | null> {
  if (isDevMode) {
    return mockJobMaterials.find(m => m.id === id) || null
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('job_materials')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching job material:', error)
    return null
  }

  return data as JobMaterial
}

// ============================================
// BID SHEET MATERIALS (JUNCTION TABLE)
// ============================================

export interface BidSheetMaterialWithDetails extends BidSheetMaterial {
  job_material: JobMaterial
}

export async function getBidSheetMaterials(bidSheetId: string): Promise<BidSheetMaterialWithDetails[]> {
  if (isDevMode) {
    const materials = mockBidSheetMaterials.filter(m => m.bid_sheet_id === bidSheetId)
    return materials.map(m => ({
      ...m,
      job_material: mockJobMaterials.find(jm => jm.id === m.job_material_id)!,
    })).filter(m => m.job_material) // Filter out any with missing job materials
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_materials')
    .select('*, job_material:job_materials(*)')
    .eq('bid_sheet_id', bidSheetId)
    .order('row_number', { ascending: true })

  if (error) {
    console.error('Error fetching bid sheet materials:', error)
    return []
  }

  return data as BidSheetMaterialWithDetails[]
}

export async function saveBidSheetMaterials(
  bidSheetId: string,
  materials: Array<{
    id?: string
    job_material_id: string
    quantity: number
    unit_cost_override?: number | null
    notes?: string | null
  }>
): Promise<BidSheetMaterialWithDetails[]> {
  if (isDevMode) {
    // Remove existing materials for this bid sheet
    const existingIndexes = mockBidSheetMaterials
      .map((m, i) => m.bid_sheet_id === bidSheetId ? i : -1)
      .filter(i => i !== -1)
      .reverse()

    existingIndexes.forEach(i => mockBidSheetMaterials.splice(i, 1))

    // Add new materials
    materials.forEach((material, index) => {
      const newMaterial: BidSheetMaterial = {
        id: material.id || crypto.randomUUID(),
        bid_sheet_id: bidSheetId,
        job_material_id: material.job_material_id,
        quantity: material.quantity,
        unit_cost_override: material.unit_cost_override || null,
        notes: material.notes || null,
        row_number: index + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      mockBidSheetMaterials.push(newMaterial)
    })

    return getBidSheetMaterials(bidSheetId)
  }

  const supabase = await createClient()

  // Delete existing materials
  const { error: deleteError } = await supabase
    .from('bid_sheet_materials')
    .delete()
    .eq('bid_sheet_id', bidSheetId)

  if (deleteError) {
    console.error('Error deleting existing materials:', deleteError)
    throw new Error('Failed to update materials')
  }

  // Insert new materials
  if (materials.length > 0) {
    const materialsToInsert = materials.map((material, index) => ({
      bid_sheet_id: bidSheetId,
      job_material_id: material.job_material_id,
      quantity: material.quantity,
      unit_cost_override: material.unit_cost_override || null,
      notes: material.notes || null,
      row_number: index + 1,
    }))

    const { error: insertError } = await supabase
      .from('bid_sheet_materials')
      .insert(materialsToInsert)

    if (insertError) {
      console.error('Error inserting materials:', insertError)
      throw new Error('Failed to save materials')
    }
  }

  return getBidSheetMaterials(bidSheetId)
}

export async function addBidSheetMaterial(
  bidSheetId: string,
  jobMaterialId: string,
  quantity: number,
  unitCostOverride?: number | null,
  notes?: string | null
): Promise<BidSheetMaterial | null> {
  // Get current max row number
  const existingMaterials = await getBidSheetMaterials(bidSheetId)
  const maxRowNumber = existingMaterials.reduce((max, m) => Math.max(max, m.row_number), 0)

  const newMaterial = {
    bid_sheet_id: bidSheetId,
    job_material_id: jobMaterialId,
    quantity,
    unit_cost_override: unitCostOverride || null,
    notes: notes || null,
    row_number: maxRowNumber + 1,
  }

  if (isDevMode) {
    const material: BidSheetMaterial = {
      ...newMaterial,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockBidSheetMaterials.push(material)
    return material
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_materials')
    .insert(newMaterial)
    .select()
    .single()

  if (error) {
    console.error('Error adding material:', error)
    return null
  }

  return data as BidSheetMaterial
}

export async function updateBidSheetMaterial(
  id: string,
  updates: Partial<Pick<BidSheetMaterial, 'quantity' | 'unit_cost_override' | 'notes'>>
): Promise<BidSheetMaterial | null> {
  if (isDevMode) {
    const index = mockBidSheetMaterials.findIndex(m => m.id === id)
    if (index === -1) return null
    mockBidSheetMaterials[index] = {
      ...mockBidSheetMaterials[index],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    return mockBidSheetMaterials[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('bid_sheet_materials')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating material:', error)
    return null
  }

  return data as BidSheetMaterial
}

export async function deleteBidSheetMaterial(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockBidSheetMaterials.findIndex(m => m.id === id)
    if (index === -1) return false
    mockBidSheetMaterials.splice(index, 1)
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('bid_sheet_materials')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting material:', error)
    return false
  }

  return true
}

// ============================================
// JOB MATERIALS CRUD
// ============================================

export async function getAllJobMaterials(includeInactive = false): Promise<JobMaterial[]> {
  if (isDevMode) {
    return includeInactive ? mockJobMaterials : mockJobMaterials.filter(m => m.is_active)
  }

  const supabase = await createClient()
  let query = supabase
    .from('job_materials')
    .select('*')
    .order('category', { ascending: true })
    .order('subcategory', { ascending: true })
    .order('item_name', { ascending: true })

  if (!includeInactive) {
    query = query.eq('is_active', true)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching job materials:', error)
    return []
  }

  return data as JobMaterial[]
}

export async function createJobMaterial(material: {
  category: MaterialCategory
  subcategory?: string | null
  item_name: string
  unit: MaterialUnit
  unit_cost: number
  vendor?: string | null
  notes?: string | null
  min_quantity?: number | null
}): Promise<JobMaterial | null> {
  if (isDevMode) {
    const newMaterial: JobMaterial = {
      id: crypto.randomUUID(),
      category: material.category,
      subcategory: material.subcategory || null,
      item_name: material.item_name,
      unit: material.unit,
      unit_cost: material.unit_cost,
      vendor: material.vendor || null,
      notes: material.notes || null,
      min_quantity: material.min_quantity || null,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    mockJobMaterials.push(newMaterial)
    return newMaterial
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('job_materials')
    .insert({
      category: material.category,
      subcategory: material.subcategory || null,
      item_name: material.item_name,
      unit: material.unit,
      unit_cost: material.unit_cost,
      vendor: material.vendor || null,
      notes: material.notes || null,
      min_quantity: material.min_quantity || null,
      is_active: true,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating job material:', error)
    return null
  }

  return data as JobMaterial
}

export async function updateJobMaterial(
  id: string,
  updates: Partial<Pick<JobMaterial, 'category' | 'subcategory' | 'item_name' | 'unit' | 'unit_cost' | 'vendor' | 'notes' | 'min_quantity'>>
): Promise<JobMaterial | null> {
  if (isDevMode) {
    const index = mockJobMaterials.findIndex(m => m.id === id)
    if (index === -1) return null

    mockJobMaterials[index] = {
      ...mockJobMaterials[index],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    return mockJobMaterials[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('job_materials')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating job material:', error)
    return null
  }

  return data as JobMaterial
}

export async function deactivateJobMaterial(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockJobMaterials.findIndex(m => m.id === id)
    if (index === -1) return false

    mockJobMaterials[index] = {
      ...mockJobMaterials[index],
      is_active: false,
      updated_at: new Date().toISOString(),
    }
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('job_materials')
    .update({
      is_active: false,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) {
    console.error('Error deactivating job material:', error)
    return false
  }

  return true
}

export async function reactivateJobMaterial(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockJobMaterials.findIndex(m => m.id === id)
    if (index === -1) return false

    mockJobMaterials[index] = {
      ...mockJobMaterials[index],
      is_active: true,
      updated_at: new Date().toISOString(),
    }
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('job_materials')
    .update({
      is_active: true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) {
    console.error('Error reactivating job material:', error)
    return false
  }

  return true
}

export const MATERIAL_CATEGORIES: MaterialCategory[] = [
  'LUMBER',
  'MILLWORK',
  'SIDING',
  'WEATHERSTRIPPING',
  'SHEET GOODS',
  'SCREENING',
  'GLASS',
]

export const MATERIAL_UNITS: { value: MaterialUnit; label: string }[] = [
  { value: 'BF', label: 'Board Feet (BF)' },
  { value: 'LF', label: 'Linear Feet (LF)' },
  { value: 'SF', label: 'Square Feet (SF)' },
  { value: 'EACH', label: 'Each' },
  { value: 'BUNDLE', label: 'Bundle' },
  { value: 'SHEET', label: 'Sheet' },
]

// ============================================
// HELPER FUNCTIONS
// ============================================

export function calculateMaterialTotal(
  quantity: number,
  unitCost: number,
  unitCostOverride?: number | null
): number {
  const cost = unitCostOverride ?? unitCost
  return quantity * cost
}

export function calculateMaterialsGrandTotal(
  materials: BidSheetMaterialWithDetails[]
): number {
  return materials.reduce((total, material) => {
    const cost = material.unit_cost_override ?? material.job_material.unit_cost
    return total + (material.quantity * cost)
  }, 0)
}
