'use client'

import { ColumnDef } from '@tanstack/react-table'
import { Contact } from '@/types/database'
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
import { ArrowUpDown, MoreHorizontal, Mail, Phone, Building2 } from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'

export const columns: ColumnDef<Contact>[] = [
  {
    accessorKey: 'full_name',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="-ml-4"
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const contact = row.original
      return (
        <div className="flex flex-col">
          <Link
            href={`/contacts/${contact.id}`}
            className="font-medium hover:text-primary hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            {contact.full_name}
          </Link>
          {contact.position_title && (
            <span className="text-sm text-muted-foreground">
              {contact.position_title}
            </span>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: 'account',
    header: 'Account',
    cell: ({ row }) => {
      const account = row.original.account
      if (!account) return <span className="text-muted-foreground">-</span>
      return (
        <Link
          href={`/accounts/${account.id}`}
          className="flex items-center gap-2 hover:text-primary hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          <Building2 className="h-4 w-4 text-muted-foreground" />
          {account.name}
        </Link>
      )
    },
  },
  {
    accessorKey: 'email',
    header: 'Email',
    cell: ({ row }) => {
      const email = row.getValue('email') as string | null
      if (!email) return <span className="text-muted-foreground">-</span>
      return (
        <a
          href={`mailto:${email}`}
          className="flex items-center gap-2 hover:text-primary"
          onClick={(e) => e.stopPropagation()}
        >
          <Mail className="h-4 w-4 text-muted-foreground" />
          {email}
        </a>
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
    accessorKey: 'lead_source',
    header: 'Lead Source',
    cell: ({ row }) => {
      const source = row.getValue('lead_source') as string | null
      if (!source) return <span className="text-muted-foreground">-</span>
      return <Badge variant="secondary">{source}</Badge>
    },
  },
  {
    accessorKey: 'preferred_contact_method',
    header: 'Preferred',
    cell: ({ row }) => {
      const method = row.getValue('preferred_contact_method') as string | null
      if (!method) return <span className="text-muted-foreground">-</span>
      return <span className="text-sm">{method}</span>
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
      const contact = row.original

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
              <Link href={`/contacts/${contact.id}`}>View details</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/contacts/${contact.id}/edit`}>Edit contact</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {contact.email && (
              <DropdownMenuItem asChild>
                <a href={`mailto:${contact.email}`}>Send email</a>
              </DropdownMenuItem>
            )}
            {contact.phone && (
              <DropdownMenuItem asChild>
                <a href={`tel:${contact.phone}`}>Call</a>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              Delete contact
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
