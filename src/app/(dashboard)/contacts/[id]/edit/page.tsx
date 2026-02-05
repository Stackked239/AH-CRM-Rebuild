import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { getContact } from '@/lib/data/contacts'
import { EditContactForm } from './edit-contact-form'

interface EditContactPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: EditContactPageProps): Promise<Metadata> {
  const { id } = await params
  const contact = await getContact(id)

  return {
    title: contact ? `Edit ${contact.full_name} | AH CRM` : 'Contact Not Found',
    description: contact ? `Edit contact details for ${contact.full_name}` : 'Contact not found',
  }
}

export default async function EditContactPage({ params }: EditContactPageProps) {
  const { id } = await params
  const contact = await getContact(id)

  if (!contact) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/contacts/${contact.id}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Contact</h1>
          <p className="text-muted-foreground">
            Update {contact.full_name}'s information
          </p>
        </div>
      </div>

      <EditContactForm contact={contact} />
    </div>
  )
}
