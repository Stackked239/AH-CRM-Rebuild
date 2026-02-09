'use client'

import { useRouter } from 'next/navigation'
import { ContactForm } from '@/components/contacts/contact-form'
import { createContactAction } from '../actions'
import { Contact, Account } from '@/types/database'

interface NewContactFormProps {
  accounts: Account[]
  defaultAccountId?: string
}

export function NewContactForm({ accounts, defaultAccountId }: NewContactFormProps) {
  const router = useRouter()

  const handleSubmit = async (data: Partial<Contact>) => {
    const contact = await createContactAction(data)
    if (contact) {
      router.push(`/contacts/${contact.id}`)
    }
  }

  const defaultContact = defaultAccountId
    ? { account_id: defaultAccountId } as Contact
    : undefined

  return (
    <ContactForm
      contact={defaultContact}
      accounts={accounts}
      onSubmit={handleSubmit}
    />
  )
}
