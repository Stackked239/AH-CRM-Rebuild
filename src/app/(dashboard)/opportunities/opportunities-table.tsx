'use client'

import { useRouter } from 'next/navigation'
import { Opportunity } from '@/types/database'
import { DataTable } from '@/components/ui/data-table'
import { columns } from './columns'

interface OpportunitiesTableProps {
  opportunities: Opportunity[]
}

export function OpportunitiesTable({ opportunities }: OpportunitiesTableProps) {
  const router = useRouter()

  const handleRowClick = (opportunity: Opportunity) => {
    router.push(`/opportunities/${opportunity.id}`)
  }

  return (
    <DataTable
      columns={columns}
      data={opportunities}
      searchKey="name"
      searchPlaceholder="Search opportunities..."
      onRowClick={handleRowClick}
    />
  )
}
