'use server'

import { revalidatePath } from 'next/cache'
import {
  updateTrackerWindow,
  updateTrackerDoor,
  updateTrackerShutter,
  initializeTrackersFromBidSheet,
  type TrackerWindow,
} from '@/lib/data/trackers'
import type { TrackerDoor, TrackerShutter } from '@/types/database'

// ============================================
// WINDOW TRACKER ACTIONS
// ============================================

export async function updateWindowTrackerAction(
  id: string,
  projectId: string,
  updates: Partial<TrackerWindow>
): Promise<TrackerWindow | null> {
  const result = await updateTrackerWindow(id, updates)
  if (result) {
    revalidatePath(`/projects/${projectId}/trackers`)
    revalidatePath(`/projects/${projectId}`)
  }
  return result
}

export async function toggleWindowStatusAction(
  id: string,
  projectId: string,
  field: 'removed' | 'at_shop' | 'restored' | 'glazed' | 'installed',
  value: boolean
): Promise<TrackerWindow | null> {
  return updateWindowTrackerAction(id, projectId, { [field]: value })
}

export async function updateWindowNotesAction(
  id: string,
  projectId: string,
  notes: string
): Promise<TrackerWindow | null> {
  return updateWindowTrackerAction(id, projectId, { notes })
}

// ============================================
// DOOR TRACKER ACTIONS
// ============================================

export async function updateDoorTrackerAction(
  id: string,
  projectId: string,
  updates: Partial<TrackerDoor>
): Promise<TrackerDoor | null> {
  const result = await updateTrackerDoor(id, updates)
  if (result) {
    revalidatePath(`/projects/${projectId}/trackers`)
    revalidatePath(`/projects/${projectId}`)
  }
  return result
}

export async function toggleDoorStatusAction(
  id: string,
  projectId: string,
  field: keyof Pick<TrackerDoor,
    'jamb_done' | 'scraped' | 'repair' | 'sand' | 'prime' |
    'paint_1' | 'paint_2' | 'hardware_done' | 'slab_in' |
    'ws_done' | 'trim_done' | 'installed'
  >,
  value: boolean
): Promise<TrackerDoor | null> {
  return updateDoorTrackerAction(id, projectId, { [field]: value })
}

export async function updateDoorNotesAction(
  id: string,
  projectId: string,
  notes: string
): Promise<TrackerDoor | null> {
  return updateDoorTrackerAction(id, projectId, { notes })
}

// ============================================
// SHUTTER TRACKER ACTIONS
// ============================================

export async function updateShutterTrackerAction(
  id: string,
  projectId: string,
  updates: Partial<TrackerShutter>
): Promise<TrackerShutter | null> {
  const result = await updateTrackerShutter(id, updates)
  if (result) {
    revalidatePath(`/projects/${projectId}/trackers`)
    revalidatePath(`/projects/${projectId}`)
  }
  return result
}

export async function toggleShutterStatusAction(
  id: string,
  projectId: string,
  field: keyof Pick<TrackerShutter,
    'mill' | 'route' | 'assemble' | 'sand' |
    'prime_done' | 'paint_done' | 'install_done'
  >,
  value: boolean
): Promise<TrackerShutter | null> {
  return updateShutterTrackerAction(id, projectId, { [field]: value })
}

export async function updateShutterNotesAction(
  id: string,
  projectId: string,
  notes: string
): Promise<TrackerShutter | null> {
  return updateShutterTrackerAction(id, projectId, { notes })
}

// ============================================
// INITIALIZATION ACTION
// ============================================

export async function initializeTrackersAction(
  projectId: string,
  bidSheetId: string
): Promise<{ success: boolean; message: string; counts?: { windows: number; doors: number; shutters: number } }> {
  try {
    const counts = await initializeTrackersFromBidSheet(projectId, bidSheetId)
    revalidatePath(`/projects/${projectId}/trackers`)
    revalidatePath(`/projects/${projectId}`)

    const total = counts.windows + counts.doors + counts.shutters
    if (total === 0) {
      return {
        success: true,
        message: 'No items found in bid sheet to create trackers from.',
        counts,
      }
    }

    return {
      success: true,
      message: `Created ${counts.windows} window trackers, ${counts.doors} door trackers, and ${counts.shutters} shutter trackers.`,
      counts,
    }
  } catch (error) {
    console.error('Error initializing trackers:', error)
    return {
      success: false,
      message: 'Failed to initialize trackers. Please try again.',
    }
  }
}
