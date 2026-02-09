'use client'

import { ColumnDef } from '@tanstack/react-table'
import { Opportunity } from '@/types/database'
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
import { ArrowUpDown, MoreHorizontal, Building2, Flame, Thermometer, Snowflake, DollarSign } from 'lucide-react'
import Link from 'next/link'
import { formatCurrency, formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

function TemperatureIndicator({ temp }: { temp: string | null }) {
  if (!temp) return null

  const config = {
    Hot: { icon: Flame, color: 'text-red-500', bg: 'bg-red-50' },
    Warm: { icon: Thermometer, color: 'text-orange-500', bg: 'bg-orange-50' },
    Cold: { icon: Snowflake, color: 'text-blue-500', bg: 'bg-blue-50' },
  }[temp]

  if (!config) return null

  const Icon = config.icon
  return (
    <div className={cn('flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', config.bg, config.color)}>
      <Icon className="h-3 w-3" />
      {temp}
    </div>
  )
}

function StageIndicator({ stage }: { stage: string }) {
  const colors: Record<string, string> = {
    'Lead - Cold': 'bg-slate-100 text-slate-700',
    'Qualified Prospect': 'bg-blue-100 text-blue-700',
    'ROM': 'bg-purple-100 text-purple-700',
    'Proposal Sent': 'bg-amber-100 text-amber-700',
    'Closed Won': 'bg-green-100 text-green-700',
    'Closed Lost': 'bg-red-100 text-red-700',
  }

  return (
    <Badge variant="secondary" className={cn(colors[stage] || '')}>
      {stage}
    </Badge>
  )
}

function TierIndicator({ tier }: { tier: string | null }) {
  if (!tier) return null

  const colors: Record<string, string> = {
    'Tier 1': 'bg-green-100 text-green-700',
    'Tier 2': 'bg-yellow-100 text-yellow-700',
    'Tier 3': 'bg-red-100 text-red-700',
  }

  return (
    <Badge variant="secondary" className={cn(colors[tier] || '')}>
      {tier}
    </Badge>
  )
}

export const columns: ColumnDef<Opportunity>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="-ml-4"
        >
          Opportunity
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const opp = row.original
      return (
        <div className="flex flex-col">
          <Link
            href={`/opportunities/${opp.id}`}
            className="font-medium hover:text-primary hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            {opp.name}
          </Link>
          <span className="text-sm text-muted-foreground">
            {[opp.city_town, opp.state].filter(Boolean).join(', ')}
          </span>
        </div>
      )
    },
  },
  {
    id: 'account',
    header: 'Account',
    cell: ({ row }) => {
      const opp = row.original
      if (!opp.account?.name) return <span className="text-muted-foreground">-</span>
      return (
        <Link
          href={`/accounts/${opp.account.id}`}
          className="text-sm font-medium text-primary hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {opp.account.name}
        </Link>
      )
    },
  },
  {
    accessorKey: 'opportunity_type',
    header: 'Type',
    cell: ({ row }) => {
      const type = row.getValue('opportunity_type') as string
      return (
        <Badge variant={type === 'Commercial' ? 'default' : 'secondary'}>
          {type}
        </Badge>
      )
    },
  },
  {
    accessorKey: 'stage_name',
    header: 'Stage',
    cell: ({ row }) => {
      const stage = row.getValue('stage_name') as string
      return <StageIndicator stage={stage} />
    },
  },
  {
    accessorKey: 'lead_temperature',
    header: 'Temperature',
    cell: ({ row }) => {
      const opp = row.original
      if (opp.opportunity_type === 'Commercial') {
        return <TierIndicator tier={opp.confidence_tier} />
      }
      return <TemperatureIndicator temp={opp.lead_temperature} />
    },
  },
  {
    accessorKey: 'amount',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="-ml-4"
        >
          Amount
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const amount = row.getValue('amount') as number | null
      const opp = row.original
      const weighted = opp.opportunity_type === 'Commercial'
        ? opp.tier_weighted_value
        : opp.amount_weighted

      return (
        <div className="flex flex-col">
          <span className="font-medium">{formatCurrency(amount)}</span>
          {weighted !== null && weighted !== undefined && (
            <span className="text-xs text-muted-foreground">
              Weighted: {formatCurrency(weighted)}
            </span>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: 'close_date',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="-ml-4"
        >
          Close Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const date = row.getValue('close_date') as string | null
      if (!date) return <span className="text-muted-foreground">-</span>
      return <span className="text-sm">{formatDate(date)}</span>
    },
  },
  {
    accessorKey: 'next_step',
    header: 'Next Step',
    cell: ({ row }) => {
      const nextStep = row.getValue('next_step') as string | null
      if (!nextStep) return <span className="text-muted-foreground">-</span>
      return <span className="text-sm truncate max-w-[200px] block">{nextStep}</span>
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const opp = row.original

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
              <Link href={`/opportunities/${opp.id}`}>View details</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/opportunities/${opp.id}/edit`}>Edit opportunity</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={`/bid-sheets/new?opportunity_id=${opp.id}`}>Create bid sheet</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              Delete opportunity
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
