'use server'

import { revalidatePath } from 'next/cache'
import {
  createUser,
  updateUser,
  deactivateUser as deactivateUserData,
  reactivateUser as reactivateUserData,
} from '@/lib/data/users'
import type { User, UserRole } from '@/types/database'

export async function createUserAction(data: {
  email: string
  full_name: string
  role: UserRole
  phone?: string | null
}): Promise<User | null> {
  const user = await createUser(data)
  if (user) {
    revalidatePath('/settings/users')
  }
  return user
}

export async function updateUserAction(
  id: string,
  data: Partial<Pick<User, 'full_name' | 'role' | 'phone' | 'email'>>
): Promise<User | null> {
  const user = await updateUser(id, data)
  if (user) {
    revalidatePath('/settings/users')
  }
  return user
}

export async function deactivateUserAction(id: string): Promise<boolean> {
  const success = await deactivateUserData(id)
  if (success) {
    revalidatePath('/settings/users')
  }
  return success
}

export async function reactivateUserAction(id: string): Promise<boolean> {
  const success = await reactivateUserData(id)
  if (success) {
    revalidatePath('/settings/users')
  }
  return success
}
