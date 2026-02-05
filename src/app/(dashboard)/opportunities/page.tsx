import { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, LayoutGrid, List, DollarSign, TrendingUp, Building2, Home } from 'lucide-react'
import { getOpportunities, calculatePipelineMetrics } from '@/lib/data/opportunities'
import { formatCurrency } from '@/lib/utils'
import { OpportunitiesTable } from './opportunities-table'
import { KanbanBoard } from './kanban-board'

export const metadata: Metadata = {
  title: 'Opportunities | AH CRM',
  description: 'Manage your sales pipeline',
}

export default async function OpportunitiesPage() {
  const opportunities = await getOpportunities()
  const metrics = calculatePipelineMetrics(opportunities)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Opportunities</h1>
          <p className="text-muted-foreground">
            Manage your sales pipeline ({opportunities.length} opportunities)
          </p>
        </div>
        <Button asChild>
          <Link href="/opportunities/new">
            <Plus className="mr-2 h-4 w-4" />
            New Opportunity
          </Link>
        </Button>
      </div>

      {/* Pipeline Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pipeline</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.combined.total)}</div>
            <p className="text-xs text-muted-foreground">
              Weighted: {formatCurrency(metrics.combined.weighted)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Residential</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.residential.total)}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.residential.count} opportunities
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commercial</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.commercial.total)}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.commercial.count} opportunities
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weighted Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.combined.weighted)}</div>
            <p className="text-xs text-muted-foreground">
              Expected revenue
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="kanban" className="space-y-4">
        <TabsList>
          <TabsTrigger value="kanban" className="gap-2">
            <LayoutGrid className="h-4 w-4" />
            Kanban
          </TabsTrigger>
          <TabsTrigger value="list" className="gap-2">
            <List className="h-4 w-4" />
            List
          </TabsTrigger>
        </TabsList>
        <TabsContent value="kanban">
          <Card>
            <CardHeader>
              <CardTitle>Pipeline Board</CardTitle>
              <CardDescription>
                Drag and drop to move opportunities between stages
              </CardDescription>
            </CardHeader>
            <CardContent>
              <KanbanBoard opportunities={opportunities} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="list">
          <Card>
            <CardHeader>
              <CardTitle>All Opportunities</CardTitle>
              <CardDescription>
                Searchable list of all opportunities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <OpportunitiesTable opportunities={opportunities} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
