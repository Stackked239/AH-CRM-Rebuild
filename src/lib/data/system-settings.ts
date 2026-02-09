import { createClient } from '@/lib/supabase/server'
import type { OpportunityStage, ActivityType } from '@/types/database'

export interface PipelineStage {
  id: string
  name: OpportunityStage
  display_order: number
  color: string
  probability: number
  is_active: boolean
}

export interface LeadSource {
  id: string
  name: string
  is_active: boolean
  display_order: number
}

export interface ActivityTypeConfig {
  id: string
  type: ActivityType
  label: string
  icon: string
  is_meaningful: boolean
  is_active: boolean
}

// Mock data for development mode
const mockPipelineStages: PipelineStage[] = [
  { id: 'ps-1', name: 'Lead - Cold', display_order: 1, color: '#6B7280', probability: 10, is_active: true },
  { id: 'ps-2', name: 'Qualified Prospect', display_order: 2, color: '#3B82F6', probability: 25, is_active: true },
  { id: 'ps-3', name: 'ROM', display_order: 3, color: '#8B5CF6', probability: 50, is_active: true },
  { id: 'ps-4', name: 'Proposal Sent', display_order: 4, color: '#F59E0B', probability: 75, is_active: true },
  { id: 'ps-5', name: 'Closed Won', display_order: 5, color: '#10B981', probability: 100, is_active: true },
  { id: 'ps-6', name: 'Closed Lost', display_order: 6, color: '#EF4444', probability: 0, is_active: true },
]

const mockLeadSources: LeadSource[] = [
  { id: 'ls-1', name: 'Website', is_active: true, display_order: 1 },
  { id: 'ls-2', name: 'Referral', is_active: true, display_order: 2 },
  { id: 'ls-3', name: 'Trade Show', is_active: true, display_order: 3 },
  { id: 'ls-4', name: 'Cold Call', is_active: true, display_order: 4 },
  { id: 'ls-5', name: 'Google', is_active: true, display_order: 5 },
  { id: 'ls-6', name: 'Social Media', is_active: true, display_order: 6 },
  { id: 'ls-7', name: 'Word of Mouth', is_active: true, display_order: 7 },
  { id: 'ls-8', name: 'Architect Referral', is_active: true, display_order: 8 },
  { id: 'ls-9', name: 'Contractor Referral', is_active: true, display_order: 9 },
  { id: 'ls-10', name: 'Other', is_active: true, display_order: 10 },
]

const mockActivityTypes: ActivityTypeConfig[] = [
  { id: 'at-1', type: 'call', label: 'Phone Call', icon: 'Phone', is_meaningful: true, is_active: true },
  { id: 'at-2', type: 'email', label: 'Email', icon: 'Mail', is_meaningful: true, is_active: true },
  { id: 'at-3', type: 'meeting', label: 'Meeting', icon: 'Users', is_meaningful: true, is_active: true },
  { id: 'at-4', type: 'site_visit', label: 'Site Visit', icon: 'MapPin', is_meaningful: true, is_active: true },
  { id: 'at-5', type: 'note', label: 'Note', icon: 'FileText', is_meaningful: false, is_active: true },
  { id: 'at-6', type: 'task', label: 'Task', icon: 'CheckSquare', is_meaningful: false, is_active: true },
  { id: 'at-7', type: 'sms', label: 'SMS/Text', icon: 'MessageSquare', is_meaningful: true, is_active: true },
]

const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === 'true'

// ============================================
// PIPELINE STAGES
// ============================================

export async function getPipelineStages(): Promise<PipelineStage[]> {
  if (isDevMode) {
    return mockPipelineStages.filter(s => s.is_active).sort((a, b) => a.display_order - b.display_order)
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('pipeline_stages')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) {
    console.error('Error fetching pipeline stages:', error)
    return []
  }

  return data as PipelineStage[]
}

export async function getAllPipelineStages(): Promise<PipelineStage[]> {
  if (isDevMode) {
    return [...mockPipelineStages].sort((a, b) => a.display_order - b.display_order)
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('pipeline_stages')
    .select('*')
    .order('display_order', { ascending: true })

  if (error) {
    console.error('Error fetching pipeline stages:', error)
    return []
  }

  return data as PipelineStage[]
}

export async function updatePipelineStage(
  id: string,
  updates: Partial<Pick<PipelineStage, 'display_order' | 'color' | 'probability' | 'is_active'>>
): Promise<PipelineStage | null> {
  if (isDevMode) {
    const index = mockPipelineStages.findIndex(s => s.id === id)
    if (index === -1) return null
    mockPipelineStages[index] = { ...mockPipelineStages[index], ...updates }
    return mockPipelineStages[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('pipeline_stages')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating pipeline stage:', error)
    return null
  }

  return data as PipelineStage
}

export async function reorderPipelineStages(stageIds: string[]): Promise<boolean> {
  if (isDevMode) {
    stageIds.forEach((id, index) => {
      const stageIndex = mockPipelineStages.findIndex(s => s.id === id)
      if (stageIndex !== -1) {
        mockPipelineStages[stageIndex].display_order = index + 1
      }
    })
    return true
  }

  const supabase = await createClient()

  // Update each stage's display_order
  const updates = stageIds.map((id, index) => ({
    id,
    display_order: index + 1,
  }))

  for (const update of updates) {
    const { error } = await supabase
      .from('pipeline_stages')
      .update({ display_order: update.display_order })
      .eq('id', update.id)

    if (error) {
      console.error('Error reordering pipeline stages:', error)
      return false
    }
  }

  return true
}

// ============================================
// LEAD SOURCES
// ============================================

export async function getLeadSources(): Promise<LeadSource[]> {
  if (isDevMode) {
    return mockLeadSources.filter(s => s.is_active).sort((a, b) => a.display_order - b.display_order)
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('lead_sources')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) {
    console.error('Error fetching lead sources:', error)
    return []
  }

  return data as LeadSource[]
}

export async function getAllLeadSources(): Promise<LeadSource[]> {
  if (isDevMode) {
    return [...mockLeadSources].sort((a, b) => a.display_order - b.display_order)
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('lead_sources')
    .select('*')
    .order('display_order', { ascending: true })

  if (error) {
    console.error('Error fetching lead sources:', error)
    return []
  }

  return data as LeadSource[]
}

export async function createLeadSource(name: string): Promise<LeadSource | null> {
  if (isDevMode) {
    const maxOrder = Math.max(...mockLeadSources.map(s => s.display_order), 0)
    const newSource: LeadSource = {
      id: `ls-${Date.now()}`,
      name,
      is_active: true,
      display_order: maxOrder + 1,
    }
    mockLeadSources.push(newSource)
    return newSource
  }

  const supabase = await createClient()

  // Get max display order
  const { data: maxData } = await supabase
    .from('lead_sources')
    .select('display_order')
    .order('display_order', { ascending: false })
    .limit(1)
    .single()

  const maxOrder = maxData?.display_order || 0

  const { data, error } = await supabase
    .from('lead_sources')
    .insert({
      name,
      is_active: true,
      display_order: maxOrder + 1,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating lead source:', error)
    return null
  }

  return data as LeadSource
}

export async function updateLeadSource(
  id: string,
  updates: Partial<Pick<LeadSource, 'name' | 'is_active' | 'display_order'>>
): Promise<LeadSource | null> {
  if (isDevMode) {
    const index = mockLeadSources.findIndex(s => s.id === id)
    if (index === -1) return null
    mockLeadSources[index] = { ...mockLeadSources[index], ...updates }
    return mockLeadSources[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('lead_sources')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating lead source:', error)
    return null
  }

  return data as LeadSource
}

export async function deleteLeadSource(id: string): Promise<boolean> {
  if (isDevMode) {
    const index = mockLeadSources.findIndex(s => s.id === id)
    if (index === -1) return false
    mockLeadSources.splice(index, 1)
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('lead_sources')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting lead source:', error)
    return false
  }

  return true
}

// ============================================
// ACTIVITY TYPES
// ============================================

export async function getActivityTypes(): Promise<ActivityTypeConfig[]> {
  if (isDevMode) {
    return mockActivityTypes.filter(t => t.is_active)
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('activity_types')
    .select('*')
    .eq('is_active', true)
    .order('type', { ascending: true })

  if (error) {
    console.error('Error fetching activity types:', error)
    return []
  }

  return data as ActivityTypeConfig[]
}

export async function getAllActivityTypes(): Promise<ActivityTypeConfig[]> {
  if (isDevMode) {
    return [...mockActivityTypes]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('activity_types')
    .select('*')
    .order('type', { ascending: true })

  if (error) {
    console.error('Error fetching activity types:', error)
    return []
  }

  return data as ActivityTypeConfig[]
}

export async function updateActivityType(
  id: string,
  updates: Partial<Pick<ActivityTypeConfig, 'label' | 'icon' | 'is_meaningful' | 'is_active'>>
): Promise<ActivityTypeConfig | null> {
  if (isDevMode) {
    const index = mockActivityTypes.findIndex(t => t.id === id)
    if (index === -1) return null
    mockActivityTypes[index] = { ...mockActivityTypes[index], ...updates }
    return mockActivityTypes[index]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('activity_types')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating activity type:', error)
    return null
  }

  return data as ActivityTypeConfig
}

// ============================================
// GENERIC SYSTEM SETTINGS
// ============================================

export interface SystemSetting {
  key: string
  value: unknown
  updated_at: string
}

export async function getSystemSetting<T>(key: string, defaultValue: T): Promise<T> {
  if (isDevMode) {
    // Return default for dev mode
    return defaultValue
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('system_settings')
    .select('value')
    .eq('key', key)
    .single()

  if (error || !data) {
    return defaultValue
  }

  return data.value as T
}

export async function setSystemSetting(key: string, value: unknown): Promise<boolean> {
  if (isDevMode) {
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('system_settings')
    .upsert({
      key,
      value,
      updated_at: new Date().toISOString(),
    })

  if (error) {
    console.error('Error setting system setting:', error)
    return false
  }

  return true
}

// Stage colors for the pipeline
export const STAGE_COLORS = [
  { name: 'Gray', value: '#6B7280' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Orange', value: '#F59E0B' },
  { name: 'Yellow', value: '#EAB308' },
  { name: 'Green', value: '#10B981' },
  { name: 'Teal', value: '#14B8A6' },
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Indigo', value: '#6366F1' },
  { name: 'Purple', value: '#8B5CF6' },
  { name: 'Pink', value: '#EC4899' },
]
