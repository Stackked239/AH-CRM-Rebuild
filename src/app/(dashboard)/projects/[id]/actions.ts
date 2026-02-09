'use server'

import { revalidatePath } from 'next/cache'
import {
  createProject,
  updateProject,
  updateProjectStatus as updateProjectStatusData,
  deleteProject as deleteProjectData,
  CreateProjectData,
} from '@/lib/data/projects'
import type { Project, ProjectStatus } from '@/types/database'

export async function createProjectAction(data: CreateProjectData): Promise<Project | null> {
  const project = await createProject(data)
  if (project) {
    revalidatePath('/projects')
    revalidatePath('/dashboard')
    revalidatePath(`/opportunities/${data.opportunity_id}`)
  }
  return project
}

export async function updateProjectAction(id: string, data: Partial<Project>): Promise<Project | null> {
  const project = await updateProject(id, data)
  if (project) {
    revalidatePath('/projects')
    revalidatePath(`/projects/${id}`)
    revalidatePath('/dashboard')
  }
  return project
}

export async function updateProjectStatusAction(id: string, status: ProjectStatus): Promise<Project | null> {
  const project = await updateProjectStatusData(id, status)
  if (project) {
    revalidatePath('/projects')
    revalidatePath(`/projects/${id}`)
    revalidatePath('/dashboard')
  }
  return project
}

export async function deleteProjectAction(id: string): Promise<boolean> {
  const success = await deleteProjectData(id)
  if (success) {
    revalidatePath('/projects')
    revalidatePath('/dashboard')
  }
  return success
}

// Server action to create a project from a won opportunity
export async function createProjectFromOpportunityAction(
  opportunityId: string,
  opportunityName: string,
  bidSheetId?: string,
  proposalPrice?: number
): Promise<Project | null> {
  return createProjectAction({
    opportunity_id: opportunityId,
    bid_sheet_id: bidSheetId,
    name: opportunityName,
    proposal_price: proposalPrice,
    target_margin: 0.60,
  })
}
