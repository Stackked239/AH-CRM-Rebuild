import { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { NewAccountForm } from './new-account-form'

export const metadata: Metadata = {
  title: 'New Account | AH CRM',
  description: 'Create a new account',
}

export default function NewAccountPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/accounts">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Account</h1>
          <p className="text-muted-foreground">
            Create a new residential or commercial account
          </p>
        </div>
      </div>

      <NewAccountForm />
    </div>
  )
}
