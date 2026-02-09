import { Metadata } from 'next'
import { getWinLossReport, formatCurrency } from '@/lib/data/reports'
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
import { ChartContainer, HorizontalStackedBarChart, SimplePieChart } from '../components/chart-container'
import { ExportButton } from '../components/export-button'
import { WinLossFilters } from './win-loss-filters'
import { Trophy, XCircle, Target, DollarSign } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Win/Loss Analysis | AH CRM',
  description: 'Analyze closed deals and win rates',
}

interface PageProps {
  searchParams: Promise<{ startDate?: string; endDate?: string }>
}

export default async function WinLossReportPage({ searchParams }: PageProps) {
  const params = await searchParams
  const { startDate, endDate } = params
  const report = await getWinLossReport(startDate, endDate)

  const sourceChartData = report.bySource.map((source) => ({
    label: source.source,
    value: source.won,
    secondaryValue: source.lost,
    color: 'bg-green-500',
    secondaryColor: 'bg-red-400',
  }))

  const pieData = [
    { label: 'Won', value: report.summary.totalWon, color: '#22c55e' },
    { label: 'Lost', value: report.summary.totalLost, color: '#ef4444' },
  ]

  // Prepare export data
  const exportData = report.records.map((r) => ({
    name: r.name,
    amount: r.amount,
    outcome: r.stage === 'Closed Won' ? 'Won' : 'Lost',
    leadSource: r.leadSource || 'Unknown',
    owner: r.ownerName,
    type: r.opportunityType,
    closedDate: r.closedDate,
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
            <span>Win/Loss Analysis</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Win/Loss Analysis</h1>
          <p className="text-muted-foreground">
            Analyze closed deals by source, type, and rep with win rates
          </p>
        </div>
        <ExportButton data={exportData} filename="win-loss-report" />
      </div>

      {/* Date Filter */}
      <Card>
        <CardContent className="pt-6">
          <WinLossFilters />
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <ReportCardGrid columns={4}>
        <ReportCard
          title="Deals Won"
          value={report.summary.totalWon}
          icon={Trophy}
          subtitle={`${formatCurrency(report.summary.wonValue)} total value`}
        />
        <ReportCard
          title="Deals Lost"
          value={report.summary.totalLost}
          icon={XCircle}
          subtitle={`${formatCurrency(report.summary.lostValue)} total value`}
        />
        <ReportCard
          title="Win Rate"
          value={`${report.summary.winRate}%`}
          icon={Target}
          subtitle="Conversion rate"
        />
        <ReportCard
          title="Avg Deal Size"
          value={formatCurrency(report.summary.avgDealSize)}
          icon={DollarSign}
          subtitle="Won deals only"
        />
      </ReportCardGrid>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <ChartContainer title="Win/Loss by Source" description="Won vs Lost by lead source">
          <div className="flex items-center gap-4 mb-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-green-500" />
              <span>Won</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-red-400" />
              <span>Lost</span>
            </div>
          </div>
          <HorizontalStackedBarChart
            data={sourceChartData}
            valueFormatter={(v) => v.toString()}
          />
        </ChartContainer>

        <ChartContainer title="Win/Loss Distribution" description="Overall outcome breakdown">
          {report.summary.totalWon + report.summary.totalLost > 0 ? (
            <SimplePieChart data={pieData} />
          ) : (
            <div className="flex h-[200px] items-center justify-center text-muted-foreground">
              No closed deals in this period
            </div>
          )}
        </ChartContainer>
      </div>

      {/* Source Analysis Table */}
      <Card>
        <CardHeader>
          <CardTitle>Win Rate by Lead Source</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lead Source</TableHead>
                <TableHead className="text-right">Won</TableHead>
                <TableHead className="text-right">Lost</TableHead>
                <TableHead className="text-right">Win Rate</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {report.bySource.map((source) => (
                <TableRow key={source.source}>
                  <TableCell className="font-medium">{source.source}</TableCell>
                  <TableCell className="text-right text-green-600">{source.won}</TableCell>
                  <TableCell className="text-right text-red-600">{source.lost}</TableCell>
                  <TableCell className="text-right">
                    <Badge
                      variant="outline"
                      className={
                        source.winRate >= 50
                          ? 'border-green-300 bg-green-50 text-green-700'
                          : source.winRate >= 25
                          ? 'border-yellow-300 bg-yellow-50 text-yellow-700'
                          : 'border-red-300 bg-red-50 text-red-700'
                      }
                    >
                      {source.winRate}%
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(source.wonValue)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Closed Deals Table */}
      <Card>
        <CardHeader>
          <CardTitle>Closed Deals</CardTitle>
        </CardHeader>
        <CardContent>
          {report.records.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No closed deals found for the selected period
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Opportunity</TableHead>
                  <TableHead>Outcome</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Lead Source</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Closed Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.name}</TableCell>
                    <TableCell>
                      <Badge
                        variant={record.stage === 'Closed Won' ? 'default' : 'destructive'}
                        className={
                          record.stage === 'Closed Won'
                            ? 'bg-green-600 hover:bg-green-700'
                            : ''
                        }
                      >
                        {record.stage === 'Closed Won' ? 'Won' : 'Lost'}
                      </Badge>
                    </TableCell>
                    <TableCell>{record.opportunityType}</TableCell>
                    <TableCell>{record.leadSource || 'Unknown'}</TableCell>
                    <TableCell>{record.ownerName}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(record.amount)}
                    </TableCell>
                    <TableCell>
                      {new Date(record.closedDate).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
