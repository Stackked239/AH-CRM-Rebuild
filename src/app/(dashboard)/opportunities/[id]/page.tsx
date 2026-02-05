import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft,
  Building2,
  Calendar,
  DollarSign,
  Edit,
  FileText,
  Flame,
  Home,
  MapPin,
  Snowflake,
  Thermometer,
  Trash2,
  User,
} from 'lucide-react'
import { getOpportunity } from '@/lib/data/opportunities'
import { formatCurrency, formatDate, formatDateTime, formatPercent } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface OpportunityDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: OpportunityDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const opportunity = await getOpportunity(id)

  return {
    title: opportunity ? `${opportunity.name} | AH CRM` : 'Opportunity Not Found',
    description: opportunity ? `Opportunity details for ${opportunity.name}` : 'Opportunity not found',
  }
}

const STAGE_COLORS: Record<string, string> = {
  'Lead - Cold': 'bg-slate-100 text-slate-700',
  'Qualified Prospect': 'bg-blue-100 text-blue-700',
  'ROM': 'bg-purple-100 text-purple-700',
  'Proposal Sent': 'bg-amber-100 text-amber-700',
  'Closed Won': 'bg-green-100 text-green-700',
  'Closed Lost': 'bg-red-100 text-red-700',
}

export default async function OpportunityDetailPage({ params }: OpportunityDetailPageProps) {
  const { id } = await params
  const opportunity = await getOpportunity(id)

  if (!opportunity) {
    notFound()
  }

  const isCommercial = opportunity.opportunity_type === 'Commercial'
  const address = [
    opportunity.street,
    opportunity.city_town,
    opportunity.state,
    opportunity.zip_code,
  ].filter(Boolean).join(', ')

  const tempIconMap: Record<string, typeof Flame> = {
    Hot: Flame,
    Warm: Thermometer,
    Cold: Snowflake,
  }
  const TemperatureIcon = opportunity.lead_temperature ? tempIconMap[opportunity.lead_temperature] : null

  const tempColorMap: Record<string, string> = {
    Hot: 'text-red-500',
    Warm: 'text-orange-500',
    Cold: 'text-blue-500',
  }
  const tempColors = opportunity.lead_temperature ? tempColorMap[opportunity.lead_temperature] : ''

  const tierColorMap: Record<string, string> = {
    'Tier 1': 'bg-green-100 text-green-700',
    'Tier 2': 'bg-yellow-100 text-yellow-700',
    'Tier 3': 'bg-red-100 text-red-700',
  }
  const tierColors = opportunity.confidence_tier ? tierColorMap[opportunity.confidence_tier] : ''

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/opportunities">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">{opportunity.name}</h1>
              <Badge variant={isCommercial ? 'default' : 'secondary'}>
                {opportunity.opportunity_type}
              </Badge>
              <Badge className={cn(STAGE_COLORS[opportunity.stage_name] || '')}>
                {opportunity.stage_name}
              </Badge>
            </div>
            {address && (
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                <MapPin className="h-4 w-4" />
                {address}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href={`/opportunities/${opportunity.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
          <Button variant="outline" className="text-destructive hover:text-destructive">
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Details */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Opportunity Details</CardTitle>
            <CardDescription>Key information about this opportunity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Financial Info */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Amount</p>
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(opportunity.amount)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  {isCommercial ? 'Tier Weighted' : 'Weighted Value'}
                </p>
                <p className="text-xl font-semibold">
                  {formatCurrency(isCommercial ? opportunity.tier_weighted_value : opportunity.amount_weighted)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Probability</p>
                <p className="text-xl font-semibold">{formatPercent(opportunity.probability)}</p>
              </div>
            </div>

            <Separator />

            {/* Pipeline Specific Info */}
            {isCommercial ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Commercial Milestone</p>
                  <p>{opportunity.commercial_milestone || '-'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Confidence Tier</p>
                  {opportunity.confidence_tier ? (
                    <Badge className={cn(tierColors)}>
                      {opportunity.confidence_tier}
                    </Badge>
                  ) : (
                    <p>-</p>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">External Dependency</p>
                  <p>{opportunity.external_dependency || 'None'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Days Since Milestone Change</p>
                  <p>{opportunity.days_since_milestone_change ?? '-'}</p>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Lead Temperature</p>
                  {TemperatureIcon ? (
                    <div className={cn('flex items-center gap-2', tempColors)}>
                      <TemperatureIcon className="h-5 w-5" />
                      {opportunity.lead_temperature}
                    </div>
                  ) : (
                    <p>-</p>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">In Budget Range</p>
                  <p>{opportunity.lead_in_budget_range ? 'Yes' : opportunity.lead_in_budget_range === false ? 'No' : '-'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Services Interested In</p>
                  <p>{opportunity.lead_in_services || '-'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">ROM Day Counter</p>
                  <p>{opportunity.rom_day_counter ?? '-'}</p>
                </div>
              </div>
            )}

            <Separator />

            {/* General Info */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Lead Source</p>
                <p>{opportunity.lead_source || '-'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Close Date</p>
                <p>{opportunity.close_date ? formatDate(opportunity.close_date) : '-'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Next Step</p>
                <p>{opportunity.next_step || '-'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Referred By</p>
                <p>{opportunity.referred_by || opportunity.internal_referral || '-'}</p>
              </div>
            </div>

            {/* Description */}
            {opportunity.description && (
              <>
                <Separator />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Description</p>
                  <p className="whitespace-pre-wrap">{opportunity.description}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full" asChild>
                <Link href={`/bid-sheets/new?opportunity_id=${opportunity.id}`}>
                  Create Bid Sheet
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href={`/activities/new?related_to=opportunity&related_id=${opportunity.id}`}>
                  Log Activity
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Related Account */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {isCommercial ? <Building2 className="h-5 w-5" /> : <Home className="h-5 w-5" />}
                Account
              </CardTitle>
            </CardHeader>
            <CardContent>
              {opportunity.account ? (
                <Link
                  href={`/accounts/${opportunity.account.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {opportunity.account.name}
                </Link>
              ) : (
                <p className="text-muted-foreground">No account linked</p>
              )}
            </CardContent>
          </Card>

          {/* Primary Contact */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Primary Contact
              </CardTitle>
            </CardHeader>
            <CardContent>
              {opportunity.primary_contact ? (
                <Link
                  href={`/contacts/${opportunity.primary_contact.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {opportunity.primary_contact.full_name}
                </Link>
              ) : (
                <p className="text-muted-foreground">No contact linked</p>
              )}
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Last Stage Change</span>
                <span>{opportunity.last_stage_change_date ? formatDate(opportunity.last_stage_change_date) : '-'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Last Activity</span>
                <span>{opportunity.last_activity_date ? formatDate(opportunity.last_activity_date) : 'Never'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Created</span>
                <span>{formatDate(opportunity.created_at)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bid Sheet Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Bid Sheet</CardTitle>
            <CardDescription>Pricing and proposal details</CardDescription>
          </div>
          <Button asChild>
            <Link href={`/bid-sheets/new?opportunity_id=${opportunity.id}`}>
              Create Bid Sheet
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Bid sheet will be displayed here when created. Use the button above to create a new bid sheet for this opportunity.
          </p>
        </CardContent>
      </Card>

      {/* Activity Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Timeline</CardTitle>
          <CardDescription>Recent activities for this opportunity</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Activity timeline will be displayed here when the Activity module is built.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
