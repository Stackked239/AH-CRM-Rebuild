import { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { getAccounts } from '@/lib/data/accounts'
import { AccountsTable } from './accounts-table'

export const metadata: Metadata = {
  title: 'Accounts | AH CRM',
  description: 'Manage your accounts',
}

export default async function AccountsPage() {
  const accounts = await getAccounts()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Accounts</h1>
          <p className="text-muted-foreground">
            Manage your residential and commercial accounts ({accounts.length} total)
          </p>
        </div>
        <Button asChild>
          <Link href="/accounts/new">
            <Plus className="mr-2 h-4 w-4" />
            New Account
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          <AccountsTable accounts={accounts} />
        </CardContent>
      </Card>
    </div>
  )
}
