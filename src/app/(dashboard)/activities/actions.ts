'use server'

import { revalidatePath } from 'next/cache'
import { createActivity, updateActivity, deleteActivity as deleteActivityData } from '@/lib/data/activities'
import { Activity } from '@/types/database'

export async function createActivityAction(data: Partial<Activity>): Promise<Activity | null> {
  const activity = await createActivity(data)
  if (activity) {
    revalidatePath('/activities')
    // Also revalidate related record pages
    if (activity.related_to_type && activity.related_to_id) {
      const basePath = {
        contact: '/contacts',
        account: '/accounts',
        opportunity: '/opportunities',
        project: '/projects',
      }[activity.related_to_type]
      if (basePath) {
        revalidatePath(`${basePath}/${activity.related_to_id}`)
      }
    }
    revalidatePath('/dashboard')
  }
  return activity
}

export async function updateActivityAction(id: string, data: Partial<Activity>): Promise<Activity | null> {
  const activity = await updateActivity(id, data)
  if (activity) {
    revalidatePath('/activities')
    revalidatePath(`/activities/${id}`)
    revalidatePath('/dashboard')
  }
  return activity
}

export async function deleteActivityAction(id: string): Promise<boolean> {
  const success = await deleteActivityData(id)
  if (success) {
    revalidatePath('/activities')
    revalidatePath('/dashboard')
  }
  return success
}

export async function toggleTaskCompleteAction(id: string, completed: boolean): Promise<Activity | null> {
  return updateActivityAction(id, {
    status: completed ? 'Completed' : 'Open',
    completed_at: completed ? new Date().toISOString() : null,
  })
}
