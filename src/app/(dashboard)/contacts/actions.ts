'use server'

import { revalidatePath } from 'next/cache'
import { createContact, updateContact, deleteContact as deleteContactData } from '@/lib/data/contacts'
import { Contact } from '@/types/database'

export async function createContactAction(data: Partial<Contact>): Promise<Contact | null> {
  const contact = await createContact(data)
  if (contact) {
    revalidatePath('/contacts')
  }
  return contact
}

export async function updateContactAction(id: string, data: Partial<Contact>): Promise<Contact | null> {
  const contact = await updateContact(id, data)
  if (contact) {
    revalidatePath('/contacts')
    revalidatePath(`/contacts/${id}`)
  }
  return contact
}

export async function deleteContactAction(id: string): Promise<boolean> {
  const success = await deleteContactData(id)
  if (success) {
    revalidatePath('/contacts')
  }
  return success
}
