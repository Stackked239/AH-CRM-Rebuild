import { Metadata } from 'next'
import { getRevenueReport, formatCurrency, formatPeriod } from '@/lib/data/reports'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ReportCard, ReportCardGrid } from '../components/report-card'
import { ChartContainer, SimpleLineChart, SimpleBarChart } from '../components/chart-container'
import { ExportButton } from '../components/export-button'
import { RevenueFilters } from './revenue-filters'
import { DollarSign, TrendingUp, Target, BarChart3 } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Revenue Report | AH CRM',
  description: 'View closed won revenue by period',
}

interface PageProps {
  searchParams: Promise<{ startDate?: string; endDate?: string }>
}

export default async function RevenueReportPage({ searchParams }: PageProps) {
  const params = await searchParams
  const { startDate, endDate } = params
  const report = await getRevenueReport(startDate, endDate)

  const lineChartData = report.byPeriod.map((period) => ({
    label: formatPeriod(period.period),
    value: period.revenue,
  }))

  const barChartData = report.byPeriod.map((period) => ({
    label: formatPeriod(period.period),
    value: period.revenue,
  }))

  // Calculate growth rate
  let growthRate = 0
  if (report.byPeriod.length >= 2) {
    const lastPeriod = report.byPeriod[report.byPeriod.length - 1]
    const previousPeriod = report.byPeriod[report.byPeriod.length - 2]
    if (previousPeriod.revenue > 0) {
      growthRate = Math.round(
        ((lastPeriod.revenue - previousPeriod.revenue) / previousPeriod.revenue) * 100
      )
    }
  }

  // Prepare export data
  const exportData = report.byPeriod.map((p) => ({
    period: formatPeriod(p.period),
    revenue: p.revenue,
    dealCount: p.dealCount,
    avgDealSize: p.dealCount > 0 ? Math.round(p.revenue / p.dealCount) : 0,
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
            <span>Revenue Report</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Revenue Report</h1>
          <p className="text-muted-foreground">
            Closed Won revenue by period
          </p>
        </div>
        <ExportButton data={exportData} filename="revenue-report" />
      </div>

      {/* Date Filter */}
      <Card>
        <CardContent className="pt-6">
          <RevenueFilters />
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <ReportCardGrid columns={4}>
        <ReportCard
          title="Total Revenue"
          value={formatCurrency(report.totals.totalRevenue)}
          icon={DollarSign}
          subtitle="Closed Won deals"
        />
        <ReportCard
          title="Deals Closed"
          value={report.totals.dealCount}
          icon={Target}
          subtitle="In selected period"
        />
        <ReportCard
          title="Avg Deal Size"
          value={formatCurrency(report.totals.avgDealSize)}
          icon={BarChart3}
          subtitle="Per closed deal"
        />
        <ReportCard
          title="Period Growth"
          value={`${growthRate >= 0 ? '+' : ''}${growthRate}%`}
          icon={TrendingUp}
          trend={report.byPeriod.length >= 2 ? { value: Math.abs(growthRate), isPositive: growthRate >= 0 } : undefined}
          subtitle="vs previous period"
        />
      </ReportCardGrid>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <ChartContainer title="Revenue Trend" description="Monthly revenue over time">
          {report.byPeriod.length > 0 ? (
            <SimpleLineChart
              data={lineChartData}
              valueFormatter={formatCurrency}
              height={250}
            />
          ) : (
            <div className="flex h-[250px] items-center justify-center text-muted-foreground">
              No revenue data for selected period
            </div>
          )}
        </ChartContainer>

        <ChartContainer title="Revenue by Month" description="Monthly breakdown">
          {report.byPeriod.length > 0 ? (
            <SimpleBarChart
              data={barChartData}
              valueFormatter={formatCurrency}
            />
          ) : (
            <div className="flex h-[200px] items-center justify-center text-muted-foreground">
              No revenue data for selected period
            </div>
          )}
        </ChartContainer>
      </div>

      {/* Monthly Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue by Period</CardTitle>
        </CardHeader>
        <CardContent>
          {report.byPeriod.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No closed deals found for the selected period
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Period</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Deals Closed</TableHead>
                  <TableHead className="text-right">Avg Deal Size</TableHead>
                  <TableHead className="text-right">% of Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.byPeriod.map((period, index) => {
                  const prevPeriod = index > 0 ? report.byPeriod[index - 1] : null
                  const growth = prevPeriod && prevPeriod.revenue > 0
                    ? Math.round(((period.revenue - prevPeriod.revenue) / prevPeriod.revenue) * 100)
                    : null

                  return (
                    <TableRow key={period.period}>
                      <TableCell className="font-medium">
                        {formatPeriod(period.period)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <span className="font-medium">{formatCurrency(period.revenue)}</span>
                          {growth !== null && (
                            <span
                              className={`text-xs ${
                                growth >= 0 ? 'text-green-600' : 'text-red-600'
                              }`}
                            >
                              {growth >= 0 ? '+' : ''}{growth}%
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{period.dealCount}</TableCell>
                      <TableCell className="text-right">
                        {period.dealCount > 0
                          ? formatCurrency(period.revenue / period.dealCount)
                          : '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        {report.totals.totalRevenue > 0
                          ? ((period.revenue / report.totals.totalRevenue) * 100).toFixed(1)
                          : 0}%
                      </TableCell>
                    </TableRow>
                  )
                })}
                <TableRow className="font-bold bg-muted/50">
                  <TableCell>Total</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(report.totals.totalRevenue)}
                  </TableCell>
                  <TableCell className="text-right">{report.totals.dealCount}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(report.totals.avgDealSize)}
                  </TableCell>
                  <TableCell className="text-right">100%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
