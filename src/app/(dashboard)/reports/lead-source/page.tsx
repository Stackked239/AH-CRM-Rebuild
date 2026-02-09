import { Metadata } from 'next'
import { getLeadSourceReport, formatCurrency } from '@/lib/data/reports'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ReportCard, ReportCardGrid } from '../components/report-card'
import { ChartContainer, SimpleBarChart, SimplePieChart } from '../components/chart-container'
import { ExportButton } from '../components/export-button'
import { Users, Target, DollarSign, TrendingUp } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Lead Source Analysis | AH CRM',
  description: 'Analyze conversion rates and revenue by lead source',
}

export default async function LeadSourceReportPage() {
  const report = await getLeadSourceReport()

  const conversionChartData = report.bySource.map((source) => ({
    label: source.source,
    value: source.conversionRate,
    color: getConversionColor(source.conversionRate),
  }))

  const revenueChartData = report.bySource
    .filter((s) => s.revenue > 0)
    .map((source) => ({
      label: source.source,
      value: source.revenue,
    }))

  const pieColors = ['#3b82f6', '#22c55e', '#f97316', '#a855f7', '#eab308', '#06b6d4']
  const pieData = report.bySource.map((source, index) => ({
    label: source.source,
    value: source.leads,
    color: pieColors[index % pieColors.length],
  }))

  // Find best performing source
  const bestSource = report.bySource.reduce(
    (best, current) =>
      current.conversionRate > (best?.conversionRate || 0) ? current : best,
    report.bySource[0]
  )

  // Prepare export data
  const exportData = report.bySource.map((s) => ({
    source: s.source,
    totalLeads: s.leads,
    qualified: s.qualified,
    proposals: s.proposals,
    won: s.won,
    lost: s.lost,
    conversionRate: `${s.conversionRate}%`,
    revenue: s.revenue,
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Link href="/reports" className="hover:text-foreground">
              Reports
            </Link>
            <span>/</span>
            <span>Lead Source Analysis</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Lead Source Analysis</h1>
          <p className="text-muted-foreground">
            Conversion rates and revenue by lead source
          </p>
        </div>
        <ExportButton data={exportData} filename="lead-source-report" />
      </div>

      {/* Summary Cards */}
      <ReportCardGrid columns={4}>
        <ReportCard
          title="Total Leads"
          value={report.totals.totalLeads}
          icon={Users}
          subtitle="All lead sources"
        />
        <ReportCard
          title="Total Won"
          value={report.totals.totalWon}
          icon={Target}
          subtitle="Closed Won deals"
        />
        <ReportCard
          title="Overall Conversion"
          value={`${report.totals.overallConversionRate}%`}
          icon={TrendingUp}
          subtitle="Lead to Won"
        />
        <ReportCard
          title="Total Revenue"
          value={formatCurrency(report.totals.totalRevenue)}
          icon={DollarSign}
          subtitle="From all sources"
        />
      </ReportCardGrid>

      {/* Best Performing Source Callout */}
      {bestSource && bestSource.conversionRate > 0 && (
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-green-600">Best Performing Source</p>
                <p className="text-2xl font-bold text-green-700">{bestSource.source}</p>
                <p className="text-sm text-green-600">
                  {bestSource.conversionRate}% conversion rate with {formatCurrency(bestSource.revenue)} revenue
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <ChartContainer title="Conversion Rate by Source" description="Lead to Won conversion percentage">
          {report.bySource.length > 0 ? (
            <SimpleBarChart
              data={conversionChartData}
              valueFormatter={(v) => `${v}%`}
              maxValue={100}
            />
          ) : (
            <div className="flex h-[200px] items-center justify-center text-muted-foreground">
              No lead source data available
            </div>
          )}
        </ChartContainer>

        <ChartContainer title="Lead Distribution" description="Leads by source">
          {report.bySource.length > 0 ? (
            <SimplePieChart data={pieData} />
          ) : (
            <div className="flex h-[200px] items-center justify-center text-muted-foreground">
              No lead source data available
            </div>
          )}
        </ChartContainer>
      </div>

      {/* Revenue by Source */}
      {revenueChartData.length > 0 && (
        <ChartContainer title="Revenue by Lead Source" description="Total revenue generated per source">
          <SimpleBarChart data={revenueChartData} valueFormatter={formatCurrency} />
        </ChartContainer>
      )}

      {/* Conversion Funnel Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lead Source Conversion Funnel</CardTitle>
        </CardHeader>
        <CardContent>
          {report.bySource.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No lead source data available
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lead Source</TableHead>
                  <TableHead className="text-right">Total Leads</TableHead>
                  <TableHead className="text-right">Qualified</TableHead>
                  <TableHead className="text-right">Proposals</TableHead>
                  <TableHead className="text-right">Won</TableHead>
                  <TableHead className="text-right">Lost</TableHead>
                  <TableHead className="text-right">Conversion Rate</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.bySource.map((source) => (
                  <TableRow key={source.source}>
                    <TableCell className="font-medium">{source.source}</TableCell>
                    <TableCell className="text-right">{source.leads}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span>{source.qualified}</span>
                        <span className="text-xs text-muted-foreground">
                          ({source.leads > 0 ? Math.round((source.qualified / source.leads) * 100) : 0}%)
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span>{source.proposals}</span>
                        <span className="text-xs text-muted-foreground">
                          ({source.qualified > 0 ? Math.round((source.proposals / source.qualified) * 100) : 0}%)
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-green-600 font-medium">
                      {source.won}
                    </TableCell>
                    <TableCell className="text-right text-red-600">
                      {source.lost}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant="outline"
                        className={getConversionBadgeClass(source.conversionRate)}
                      >
                        {source.conversionRate}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(source.revenue)}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="font-bold bg-muted/50">
                  <TableCell>Total</TableCell>
                  <TableCell className="text-right">{report.totals.totalLeads}</TableCell>
                  <TableCell className="text-right">-</TableCell>
                  <TableCell className="text-right">-</TableCell>
                  <TableCell className="text-right text-green-600">{report.totals.totalWon}</TableCell>
                  <TableCell className="text-right">-</TableCell>
                  <TableCell className="text-right">{report.totals.overallConversionRate}%</TableCell>
                  <TableCell className="text-right">{formatCurrency(report.totals.totalRevenue)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Source Performance Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Source Performance Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {report.bySource.map((source) => {
              const qualRate = source.leads > 0 ? Math.round((source.qualified / source.leads) * 100) : 0
              const propRate = source.qualified > 0 ? Math.round((source.proposals / source.qualified) * 100) : 0
              const closeRate = source.proposals > 0 ? Math.round((source.won / source.proposals) * 100) : 0

              return (
                <div key={source.source} className="p-4 rounded-lg border">
                  <h4 className="font-medium mb-3">{source.source}</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Qualification Rate</span>
                      <span className="font-medium">{qualRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Proposal Rate</span>
                      <span className="font-medium">{propRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Close Rate</span>
                      <span className="font-medium">{closeRate}%</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <span className="text-muted-foreground">Avg Deal Value</span>
                      <span className="font-medium">
                        {source.won > 0 ? formatCurrency(source.revenue / source.won) : '-'}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function getConversionColor(rate: number): string {
  if (rate >= 40) return 'bg-green-500'
  if (rate >= 25) return 'bg-yellow-500'
  if (rate >= 10) return 'bg-orange-500'
  return 'bg-red-400'
}

function getConversionBadgeClass(rate: number): string {
  if (rate >= 40) return 'border-green-300 bg-green-50 text-green-700'
  if (rate >= 25) return 'border-yellow-300 bg-yellow-50 text-yellow-700'
  if (rate >= 10) return 'border-orange-300 bg-orange-50 text-orange-700'
  return 'border-red-300 bg-red-50 text-red-700'
}
