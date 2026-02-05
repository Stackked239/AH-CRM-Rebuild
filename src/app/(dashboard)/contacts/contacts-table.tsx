'use client'

import { useRouter } from 'next/navigation'
import { Contact } from '@/types/database'
import { DataTable } from '@/components/ui/data-table'
import { columns } from './columns'

interface ContactsTableProps {
  contacts: Contact[]
}

export function ContactsTable({ contacts }: ContactsTableProps) {
  const router = useRouter()

  const handleRowClick = (contact: Contact) => {
    router.push(`/contacts/${contact.id}`)
  }

  return (
    <DataTable
      columns={columns}
      data={contacts}
      searchKey="full_name"
      searchPlaceholder="Search contacts..."
      onRowClick={handleRowClick}
    />
  )
}
