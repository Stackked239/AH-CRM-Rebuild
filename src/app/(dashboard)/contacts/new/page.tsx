import { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { NewContactForm } from './new-contact-form'
import { getAccounts } from '@/lib/data/accounts'

export const metadata: Metadata = {
  title: 'New Contact | AH CRM',
  description: 'Create a new contact',
}

interface NewContactPageProps {
  searchParams: Promise<{ account_id?: string }>
}

export default async function NewContactPage({ searchParams }: NewContactPageProps) {
  const { account_id } = await searchParams
  const accounts = await getAccounts()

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

      <NewContactForm accounts={accounts} defaultAccountId={account_id} />
    </div>
  )
}
