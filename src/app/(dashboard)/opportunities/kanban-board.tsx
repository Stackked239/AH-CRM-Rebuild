'use client'

import { useRouter } from 'next/navigation'
import { Opportunity, OpportunityStage } from '@/types/database'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { cn, formatCurrency } from '@/lib/utils'
import { Flame, Thermometer, Snowflake, Building2, Home, AlertCircle } from 'lucide-react'

const STAGES: OpportunityStage[] = [
  'Lead - Cold',
  'Qualified Prospect',
  'ROM',
  'Proposal Sent',
  'Closed Won',
  'Closed Lost',
]

const STAGE_COLORS: Record<OpportunityStage, string> = {
  'Lead - Cold': 'bg-slate-200',
  'Qualified Prospect': 'bg-blue-200',
  'ROM': 'bg-purple-200',
  'Proposal Sent': 'bg-amber-200',
  'Closed Won': 'bg-green-200',
  'Closed Lost': 'bg-red-200',
}

interface OpportunityCardProps {
  opportunity: Opportunity
  onClick: () => void
}

function OpportunityCard({ opportunity, onClick }: OpportunityCardProps) {
  const isCommercial = opportunity.opportunity_type === 'Commercial'

  const getTempIcon = () => {
    if (isCommercial) return null
    switch (opportunity.lead_temperature) {
      case 'Hot': return <Flame className="h-3 w-3 text-red-500" />
      case 'Warm': return <Thermometer className="h-3 w-3 text-orange-500" />
      case 'Cold': return <Snowflake className="h-3 w-3 text-blue-500" />
      default: return null
    }
  }

  const getTierColor = () => {
    switch (opportunity.confidence_tier) {
      case 'Tier 1': return 'bg-green-100 text-green-700'
      case 'Tier 2': return 'bg-yellow-100 text-yellow-700'
      case 'Tier 3': return 'bg-red-100 text-red-700'
      default: return ''
    }
  }

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow mb-3"
      onClick={onClick}
    >
      <CardContent className="p-3">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{opportunity.name}</p>
            <p className="text-xs text-muted-foreground truncate">
              {[opportunity.city_town, opportunity.state].filter(Boolean).join(', ')}
            </p>
          </div>
          {isCommercial ? (
            <Building2 className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          ) : (
            <Home className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-primary">
            {formatCurrency(opportunity.amount)}
          </span>
          <div className="flex items-center gap-1">
            {isCommercial ? (
              opportunity.confidence_tier && (
                <Badge variant="secondary" className={cn('text-xs', getTierColor())}>
                  {opportunity.confidence_tier}
                </Badge>
              )
            ) : (
              getTempIcon()
            )}
          </div>
        </div>

        {opportunity.has_overdue_task && (
          <div className="flex items-center gap-1 mt-2 text-xs text-destructive">
            <AlertCircle className="h-3 w-3" />
            Overdue task
          </div>
        )}
      </CardContent>
    </Card>
  )
}

interface KanbanColumnProps {
  stage: OpportunityStage
  opportunities: Opportunity[]
  onCardClick: (opp: Opportunity) => void
}

function KanbanColumn({ stage, opportunities, onCardClick }: KanbanColumnProps) {
  const total = opportunities.reduce((sum, o) => sum + (o.amount || 0), 0)

  return (
    <div className="flex-shrink-0 w-[280px]">
      <div className={cn('rounded-t-lg p-3', STAGE_COLORS[stage])}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">{stage}</h3>
          <Badge variant="secondary" className="bg-white/80">
            {opportunities.length}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {formatCurrency(total)}
        </p>
      </div>
      <div className="bg-muted/50 rounded-b-lg p-2 min-h-[400px]">
        {opportunities.map((opp) => (
          <OpportunityCard
            key={opp.id}
            opportunity={opp}
            onClick={() => onCardClick(opp)}
          />
        ))}
        {opportunities.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">
            No opportunities
          </p>
        )}
      </div>
    </div>
  )
}

interface KanbanBoardProps {
  opportunities: Opportunity[]
}

export function KanbanBoard({ opportunities }: KanbanBoardProps) {
  const router = useRouter()

  const handleCardClick = (opp: Opportunity) => {
    router.push(`/opportunities/${opp.id}`)
  }

  // Group opportunities by stage
  const groupedByStage = STAGES.reduce((acc, stage) => {
    acc[stage] = opportunities.filter(o => o.stage_name === stage)
    return acc
  }, {} as Record<OpportunityStage, Opportunity[]>)

  return (
    <ScrollArea className="w-full whitespace-nowrap">
      <div className="flex gap-4 pb-4 min-w-max">
        {STAGES.map((stage) => (
          <KanbanColumn
            key={stage}
            stage={stage}
            opportunities={groupedByStage[stage] || []}
            onCardClick={handleCardClick}
          />
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  )
}
