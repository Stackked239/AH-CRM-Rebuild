'use client'

import { useRouter } from 'next/navigation'
import { ContactForm } from '@/components/contacts/contact-form'
import { createContactAction } from '../actions'
import { Contact } from '@/types/database'

export function NewContactForm() {
  const router = useRouter()

  const handleSubmit = async (data: Partial<Contact>) => {
    const contact = await createContactAction(data)
    if (contact) {
      router.push(`/contacts/${contact.id}`)
    }
  }

  return <ContactForm onSubmit={handleSubmit} />
}
