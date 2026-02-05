'use client'

import { useRouter } from 'next/navigation'
import { Account } from '@/types/database'
import { DataTable } from '@/components/ui/data-table'
import { columns } from './columns'

interface AccountsTableProps {
  accounts: Account[]
}

export function AccountsTable({ accounts }: AccountsTableProps) {
  const router = useRouter()

  const handleRowClick = (account: Account) => {
    router.push(`/accounts/${account.id}`)
  }

  return (
    <DataTable
      columns={columns}
      data={accounts}
      searchKey="name"
      searchPlaceholder="Search accounts..."
      onRowClick={handleRowClick}
    />
  )
}
