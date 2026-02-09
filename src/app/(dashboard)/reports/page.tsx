import { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Target,
  Clock,
  FileText,
  Plus,
  ArrowRight,
} from 'lucide-react'
import {
  getSalesPipelineReport,
  getWinLossReport,
  getRevenueReport,
  formatCurrency,
} from '@/lib/data/reports'

export const metadata: Metadata = {
  title: 'Reports | AH CRM',
  description: 'Analytics and reporting',
}

const prebuiltReports = [
  {
    title: 'Sales Pipeline Report',
    description: 'Current pipeline value by stage, owner, type',
    icon: TrendingUp,
    href: '/reports/pipeline',
    color: 'bg-blue-500',
  },
  {
    title: 'Win/Loss Analysis',
    description: 'Closed deals by source, type, rep with win rate',
    icon: Target,
    href: '/reports/win-loss',
    color: 'bg-green-500',
  },
  {
    title: 'Revenue Report',
    description: 'Closed Won revenue by period',
    icon: DollarSign,
    href: '/reports/revenue',
    color: 'bg-emerald-500',
  },
  {
    title: 'Activity Report',
    description: 'Calls, emails, meetings by rep per period',
    icon: Clock,
    href: '/reports/activity',
    color: 'bg-purple-500',
  },
  {
    title: 'Lead Source Analysis',
    description: 'Conversion rates and revenue by lead source',
    icon: Users,
    href: '/reports/lead-source',
    color: 'bg-orange-500',
  },
  {
    title: 'Project Profitability',
    description: 'Actual vs budgeted hours and costs',
    icon: BarChart3,
    href: '/reports/profitability',
    color: 'bg-indigo-500',
  },
]

export default async function ReportsPage() {
  // Fetch quick stats for the dashboard
  const [pipelineReport, winLossReport, revenueReport] = await Promise.all([
    getSalesPipelineReport(),
    getWinLossReport(),
    getRevenueReport(),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">
            Analytics and insights for your business
          </p>
        </div>
        <Button disabled>
          <Plus className="mr-2 h-4 w-4" />
          Custom Report
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pipeline Value
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(pipelineReport.totals.value)}
            </div>
            <p className="text-xs text-muted-foreground">
              {pipelineReport.totals.count} open opportunities
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Win Rate
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{winLossReport.summary.winRate}%</div>
            <p className="text-xs text-muted-foreground">
              {winLossReport.summary.totalWon} won, {winLossReport.summary.totalLost} lost
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(revenueReport.totals.totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">
              {revenueReport.totals.dealCount} closed deals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Deal Size
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(revenueReport.totals.avgDealSize)}
            </div>
            <p className="text-xs text-muted-foreground">Per closed deal</p>
          </CardContent>
        </Card>
      </div>

      {/* Report Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {prebuiltReports.map((report) => {
          const Icon = report.icon
          return (
            <Link key={report.title} href={report.href}>
              <Card className="cursor-pointer hover:shadow-md transition-all hover:border-primary/50 h-full">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div
                      className={`h-10 w-10 rounded-lg ${report.color} flex items-center justify-center`}
                    >
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <CardTitle className="text-lg mt-4">{report.title}</CardTitle>
                  <CardDescription>{report.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Custom Report Builder Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Custom Report Builder
          </CardTitle>
          <CardDescription>
            Create custom reports with filters, grouping, and charts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-dashed p-8 text-center">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">Coming Soon</h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
              Custom report builder will allow you to create reports with object selection,
              field/column selection, filter conditions (AND/OR), grouping, aggregations,
              chart types, save &amp; share, schedule email delivery, and export to CSV/PDF.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
