'use client'

import { ColumnDef } from '@tanstack/react-table'
import { Account } from '@/types/database'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ArrowUpDown, MoreHorizontal, MapPin, Phone, Globe } from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'

export const columns: ColumnDef<Account>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="-ml-4"
        >
          Account Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const account = row.original
      return (
        <Link
          href={`/accounts/${account.id}`}
          className="font-medium hover:text-primary hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {account.name}
        </Link>
      )
    },
  },
  {
    accessorKey: 'type',
    header: 'Type',
    cell: ({ row }) => {
      const type = row.getValue('type') as string | null
      if (!type) return <span className="text-muted-foreground">-</span>
      return (
        <Badge variant={type === 'Commercial' ? 'default' : 'secondary'}>
          {type}
        </Badge>
      )
    },
  },
  {
    accessorKey: 'location',
    header: 'Location',
    cell: ({ row }) => {
      const account = row.original
      if (!account.shipping_city && !account.shipping_state) {
        return <span className="text-muted-foreground">-</span>
      }
      return (
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span>
            {[account.shipping_city, account.shipping_state].filter(Boolean).join(', ')}
          </span>
        </div>
      )
    },
  },
  {
    accessorKey: 'phone',
    header: 'Phone',
    cell: ({ row }) => {
      const phone = row.getValue('phone') as string | null
      if (!phone) return <span className="text-muted-foreground">-</span>
      return (
        <a
          href={`tel:${phone}`}
          className="flex items-center gap-2 hover:text-primary"
          onClick={(e) => e.stopPropagation()}
        >
          <Phone className="h-4 w-4 text-muted-foreground" />
          {phone}
        </a>
      )
    },
  },
  {
    accessorKey: 'industry',
    header: 'Industry',
    cell: ({ row }) => {
      const industry = row.getValue('industry') as string | null
      if (!industry) return <span className="text-muted-foreground">-</span>
      return <span className="text-sm">{industry}</span>
    },
  },
  {
    accessorKey: 'website',
    header: 'Website',
    cell: ({ row }) => {
      const website = row.getValue('website') as string | null
      if (!website) return <span className="text-muted-foreground">-</span>
      return (
        <a
          href={website}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 hover:text-primary"
          onClick={(e) => e.stopPropagation()}
        >
          <Globe className="h-4 w-4 text-muted-foreground" />
          <span className="truncate max-w-[150px]">{website.replace(/^https?:\/\//, '')}</span>
        </a>
      )
    },
  },
  {
    accessorKey: 'last_activity_date',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="-ml-4"
        >
          Last Activity
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const date = row.getValue('last_activity_date') as string | null
      if (!date) return <span className="text-muted-foreground">Never</span>
      return <span className="text-sm">{formatDate(date)}</span>
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const account = row.original

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-8 w-8 p-0"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href={`/accounts/${account.id}`}>View details</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/accounts/${account.id}/edit`}>Edit account</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={`/contacts/new?account_id=${account.id}`}>Add contact</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/opportunities/new?account_id=${account.id}`}>Add opportunity</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              Delete account
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
