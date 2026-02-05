import { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { NewContactForm } from './new-contact-form'

export const metadata: Metadata = {
  title: 'New Contact | AH CRM',
  description: 'Create a new contact',
}

export default function NewContactPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/contacts">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Contact</h1>
          <p className="text-muted-foreground">
            Create a new contact record
          </p>
        </div>
      </div>

      <NewContactForm />
    </div>
  )
}
