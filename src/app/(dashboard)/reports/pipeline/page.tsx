import { Metadata } from 'next'
import { getSalesPipelineReport, formatCurrency } from '@/lib/data/reports'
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
import { ChartContainer, SimpleBarChart } from '../components/chart-container'
import { ExportButton } from '../components/export-button'
import { TrendingUp, Users, DollarSign, Target } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Sales Pipeline Report | AH CRM',
  description: 'View pipeline value by stage and owner',
}

export default async function PipelineReportPage() {
  const report = await getSalesPipelineReport()

  const stageChartData = report.byStage.map((stage) => ({
    label: stage.stage,
    value: stage.value,
    color: getStageColor(stage.stage),
  }))

  const ownerChartData = report.byOwner.map((owner) => ({
    label: owner.ownerName,
    value: owner.value,
  }))

  // Prepare export data
  const exportData = [
    // Stage data
    ...report.byStage.map((s) => ({
      category: 'By Stage',
      name: s.stage,
      count: s.count,
      value: s.value,
      weightedValue: s.weightedValue,
    })),
    // Owner data
    ...report.byOwner.map((o) => ({
      category: 'By Owner',
      name: o.ownerName,
      count: o.count,
      value: o.value,
      weightedValue: o.weightedValue,
    })),
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Link href="/reports" className="hover:text-foreground">
              Reports
            </Link>
            <span>/</span>
            <span>Sales Pipeline</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Sales Pipeline Report</h1>
          <p className="text-muted-foreground">
            Current pipeline value by stage and owner
          </p>
        </div>
        <ExportButton data={exportData} filename="pipeline-report" />
      </div>

      {/* Summary Cards */}
      <ReportCardGrid columns={4}>
        <ReportCard
          title="Total Pipeline Value"
          value={formatCurrency(report.totals.value)}
          icon={DollarSign}
          subtitle="Unweighted value"
        />
        <ReportCard
          title="Weighted Pipeline"
          value={formatCurrency(report.totals.weightedValue)}
          icon={Target}
          subtitle="Probability adjusted"
        />
        <ReportCard
          title="Open Opportunities"
          value={report.totals.count}
          icon={TrendingUp}
          subtitle="Active deals"
        />
        <ReportCard
          title="Sales Reps"
          value={report.byOwner.length}
          icon={Users}
          subtitle="With open deals"
        />
      </ReportCardGrid>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <ChartContainer title="Pipeline by Stage" description="Value distribution across stages">
          <SimpleBarChart
            data={stageChartData}
            valueFormatter={formatCurrency}
          />
        </ChartContainer>

        <ChartContainer title="Pipeline by Owner" description="Value by sales rep">
          <SimpleBarChart
            data={ownerChartData}
            valueFormatter={formatCurrency}
          />
        </ChartContainer>
      </div>

      {/* Stage Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle>Pipeline by Stage</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Stage</TableHead>
                <TableHead className="text-right">Count</TableHead>
                <TableHead className="text-right">Value</TableHead>
                <TableHead className="text-right">Weighted Value</TableHead>
                <TableHead className="text-right">% of Pipeline</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {report.byStage.map((stage) => (
                <TableRow key={stage.stage}>
                  <TableCell>
                    <Badge variant="outline" className={getStageBadgeClass(stage.stage)}>
                      {stage.stage}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{stage.count}</TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(stage.value)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(stage.weightedValue)}
                  </TableCell>
                  <TableCell className="text-right">
                    {report.totals.value > 0
                      ? ((stage.value / report.totals.value) * 100).toFixed(1)
                      : 0}%
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="font-bold bg-muted/50">
                <TableCell>Total</TableCell>
                <TableCell className="text-right">{report.totals.count}</TableCell>
                <TableCell className="text-right">{formatCurrency(report.totals.value)}</TableCell>
                <TableCell className="text-right">{formatCurrency(report.totals.weightedValue)}</TableCell>
                <TableCell className="text-right">100%</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Owner Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle>Pipeline by Owner</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sales Rep</TableHead>
                <TableHead className="text-right">Open Deals</TableHead>
                <TableHead className="text-right">Total Value</TableHead>
                <TableHead className="text-right">Weighted Value</TableHead>
                <TableHead className="text-right">Avg Deal Size</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {report.byOwner.map((owner) => (
                <TableRow key={owner.ownerId}>
                  <TableCell className="font-medium">{owner.ownerName}</TableCell>
                  <TableCell className="text-right">{owner.count}</TableCell>
                  <TableCell className="text-right">{formatCurrency(owner.value)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(owner.weightedValue)}</TableCell>
                  <TableCell className="text-right">
                    {owner.count > 0 ? formatCurrency(owner.value / owner.count) : '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function getStageColor(stage: string): string {
  const colors: Record<string, string> = {
    'Lead - Cold': 'bg-slate-400',
    'Qualified Prospect': 'bg-blue-500',
    'ROM': 'bg-yellow-500',
    'Proposal Sent': 'bg-purple-500',
  }
  return colors[stage] || 'bg-primary'
}

function getStageBadgeClass(stage: string): string {
  const classes: Record<string, string> = {
    'Lead - Cold': 'border-slate-300 bg-slate-50 text-slate-700',
    'Qualified Prospect': 'border-blue-300 bg-blue-50 text-blue-700',
    'ROM': 'border-yellow-300 bg-yellow-50 text-yellow-700',
    'Proposal Sent': 'border-purple-300 bg-purple-50 text-purple-700',
  }
  return classes[stage] || ''
}
