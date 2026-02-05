import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { getAccount } from '@/lib/data/accounts'
import { EditAccountForm } from './edit-account-form'

interface EditAccountPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: EditAccountPageProps): Promise<Metadata> {
  const { id } = await params
  const account = await getAccount(id)

  return {
    title: account ? `Edit ${account.name} | AH CRM` : 'Account Not Found',
    description: account ? `Edit account details for ${account.name}` : 'Account not found',
  }
}

export default async function EditAccountPage({ params }: EditAccountPageProps) {
  const { id } = await params
  const account = await getAccount(id)

  if (!account) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/accounts/${account.id}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Account</h1>
          <p className="text-muted-foreground">
            Update {account.name}'s information
          </p>
        </div>
      </div>

      <EditAccountForm account={account} />
    </div>
  )
}
