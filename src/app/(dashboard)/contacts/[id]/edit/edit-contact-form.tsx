'use client'

import { useRouter } from 'next/navigation'
import { ContactForm } from '@/components/contacts/contact-form'
import { updateContactAction } from '../../actions'
import { Contact } from '@/types/database'

interface EditContactFormProps {
  contact: Contact
}

export function EditContactForm({ contact }: EditContactFormProps) {
  const router = useRouter()

  const handleSubmit = async (data: Partial<Contact>) => {
    const updated = await updateContactAction(contact.id, data)
    if (updated) {
      router.push(`/contacts/${contact.id}`)
    }
  }

  return <ContactForm contact={contact} onSubmit={handleSubmit} />
}
