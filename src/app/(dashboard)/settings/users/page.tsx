import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getUsers, USER_ROLES } from '@/lib/data/users'
import { UsersTable } from './users-table'

export const metadata: Metadata = {
  title: 'User Management | Settings | AH CRM',
  description: 'Manage users, roles, and permissions',
}

export default async function UsersSettingsPage() {
  const users = await getUsers(true) // Include inactive users

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/settings">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
            <p className="text-muted-foreground">
              Manage users, roles, and permissions
            </p>
          </div>
        </div>
      </div>

      <UsersTable users={users} roles={USER_ROLES} />
    </div>
  )
}
