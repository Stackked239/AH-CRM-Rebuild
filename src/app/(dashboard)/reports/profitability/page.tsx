import { Metadata } from 'next'
import { getProjectProfitabilityReport, formatCurrency } from '@/lib/data/reports'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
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
import { DollarSign, Target, TrendingUp, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Project Profitability | AH CRM',
  description: 'Analyze actual vs budgeted hours and costs',
}

export default async function ProfitabilityReportPage() {
  const report = await getProjectProfitabilityReport()

  const marginChartData = report.projects
    .filter((p) => p.grossMargin !== null)
    .map((project) => ({
      label: project.name.length > 25 ? project.name.substring(0, 25) + '...' : project.name,
      value: Math.round((project.grossMargin || 0) * 100),
      color: getMarginColor(project.variance),
    }))

  const statusPieData = [
    { label: 'On Track', value: report.summary.onTrackCount, color: '#22c55e' },
    { label: 'At Risk', value: report.summary.atRiskCount, color: '#f59e0b' },
    { label: 'Over Budget', value: report.summary.overBudgetCount, color: '#ef4444' },
  ].filter((d) => d.value > 0)

  // Prepare export data
  const exportData = report.projects.map((p) => ({
    name: p.name,
    status: p.status,
    proposalPrice: p.proposalPrice,
    materialsBudget: p.materialsBudget,
    laborBudget: p.laborBudget,
    totalBudget: p.totalBudget,
    actualHours: p.actualHours,
    budgetedHours: p.budgetedHours,
    workCompleted: p.workCompleted,
    grossMargin: p.grossMargin !== null ? `${Math.round(p.grossMargin * 100)}%` : '-',
    targetMargin: `${Math.round(p.targetMargin * 100)}%`,
    variance: `${p.variance >= 0 ? '+' : ''}${p.variance.toFixed(1)}%`,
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
            <span>Project Profitability</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Project Profitability</h1>
          <p className="text-muted-foreground">
            Actual vs budgeted hours and costs by project
          </p>
        </div>
        <ExportButton data={exportData} filename="profitability-report" />
      </div>

      {/* Summary Cards */}
      <ReportCardGrid columns={4}>
        <ReportCard
          title="Total Project Value"
          value={formatCurrency(report.summary.totalProposalValue)}
          icon={DollarSign}
          subtitle="All projects"
        />
        <ReportCard
          title="Average Margin"
          value={`${report.summary.avgMargin}%`}
          icon={Target}
          subtitle="Across active projects"
        />
        <ReportCard
          title="Avg Variance"
          value={`${report.summary.avgVariance >= 0 ? '+' : ''}${report.summary.avgVariance}%`}
          icon={TrendingUp}
          trend={{
            value: Math.abs(report.summary.avgVariance),
            isPositive: report.summary.avgVariance >= 0,
          }}
          subtitle="From target margin"
        />
        <ReportCard
          title="Projects On Track"
          value={report.summary.onTrackCount}
          icon={CheckCircle2}
          subtitle={`of ${report.projects.length} total`}
        />
      </ReportCardGrid>

      {/* Status Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-3xl font-bold text-green-700">{report.summary.onTrackCount}</p>
                <p className="text-sm text-green-600">On Track (at or above target)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 bg-yellow-50/50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-3xl font-bold text-yellow-700">{report.summary.atRiskCount}</p>
                <p className="text-sm text-yellow-600">At Risk (0-5% below target)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-200 bg-red-50/50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-3xl font-bold text-red-700">{report.summary.overBudgetCount}</p>
                <p className="text-sm text-red-600">Over Budget (&gt;5% below target)</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <ChartContainer title="Gross Margin by Project" description="Current margin percentage">
          {marginChartData.length > 0 ? (
            <SimpleBarChart
              data={marginChartData}
              valueFormatter={(v) => `${v}%`}
              maxValue={100}
            />
          ) : (
            <div className="flex h-[200px] items-center justify-center text-muted-foreground">
              No margin data available
            </div>
          )}
        </ChartContainer>

        <ChartContainer title="Project Status Distribution" description="By budget health">
          {statusPieData.length > 0 ? (
            <SimplePieChart data={statusPieData} />
          ) : (
            <div className="flex h-[200px] items-center justify-center text-muted-foreground">
              No project data available
            </div>
          )}
        </ChartContainer>
      </div>

      {/* Project Details Table */}
      <Card>
        <CardHeader>
          <CardTitle>Project Profitability Details</CardTitle>
        </CardHeader>
        <CardContent>
          {report.projects.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No projects found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Proposal</TableHead>
                  <TableHead className="text-right">Budget</TableHead>
                  <TableHead className="text-right">Hours</TableHead>
                  <TableHead className="text-right">Gross Margin</TableHead>
                  <TableHead className="text-right">Target</TableHead>
                  <TableHead className="text-right">Variance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.projects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell>
                      <div>
                        <Link
                          href={`/projects/${project.id}`}
                          className="font-medium hover:underline"
                        >
                          {project.name}
                        </Link>
                        {project.workCompleted > 0 && project.proposalPrice > 0 && (
                          <div className="mt-1">
                            <Progress
                              value={(project.workCompleted / project.proposalPrice) * 100}
                              className="h-1.5"
                            />
                            <span className="text-xs text-muted-foreground">
                              {Math.round((project.workCompleted / project.proposalPrice) * 100)}% complete
                            </span>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusBadgeClass(project.status)}>
                        {project.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(project.proposalPrice)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="text-sm">
                        <div>Mat: {formatCurrency(project.materialsBudget)}</div>
                        <div>Lab: {formatCurrency(project.laborBudget)}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="text-sm">
                        <div>{project.actualHours} actual</div>
                        <div className="text-muted-foreground">
                          {project.budgetedHours} budgeted
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {project.grossMargin !== null ? (
                        <Badge
                          variant="outline"
                          className={getMarginBadgeClass(project.variance)}
                        >
                          {Math.round(project.grossMargin * 100)}%
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {Math.round(project.targetMargin * 100)}%
                    </TableCell>
                    <TableCell className="text-right">
                      {project.grossMargin !== null ? (
                        <span
                          className={
                            project.variance >= 0
                              ? 'text-green-600 font-medium'
                              : project.variance >= -5
                              ? 'text-yellow-600 font-medium'
                              : 'text-red-600 font-medium'
                          }
                        >
                          {project.variance >= 0 ? '+' : ''}
                          {project.variance.toFixed(1)}%
                        </span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Budget Analysis Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Hours Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {report.projects
                .filter((p) => p.budgetedHours > 0)
                .map((project) => {
                  const hoursUsed = project.budgetedHours > 0
                    ? (project.actualHours / project.budgetedHours) * 100
                    : 0
                  const isOverBudget = hoursUsed > 100

                  return (
                    <div key={project.id} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium truncate max-w-[200px]">
                          {project.name}
                        </span>
                        <span className={isOverBudget ? 'text-red-600' : 'text-muted-foreground'}>
                          {project.actualHours} / {project.budgetedHours} hrs
                        </span>
                      </div>
                      <Progress
                        value={Math.min(hoursUsed, 100)}
                        className={`h-2 ${isOverBudget ? '[&>div]:bg-red-500' : ''}`}
                      />
                      {isOverBudget && (
                        <span className="text-xs text-red-600">
                          {Math.round(hoursUsed - 100)}% over budget
                        </span>
                      )}
                    </div>
                  )
                })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Work Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {report.projects
                .filter((p) => p.proposalPrice > 0)
                .map((project) => {
                  const pctComplete = project.proposalPrice > 0
                    ? (project.workCompleted / project.proposalPrice) * 100
                    : 0

                  return (
                    <div key={project.id} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium truncate max-w-[200px]">
                          {project.name}
                        </span>
                        <span className="text-muted-foreground">
                          {formatCurrency(project.workCompleted)} / {formatCurrency(project.proposalPrice)}
                        </span>
                      </div>
                      <Progress value={pctComplete} className="h-2" />
                      <span className="text-xs text-muted-foreground">
                        {Math.round(pctComplete)}% complete
                      </span>
                    </div>
                  )
                })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function getMarginColor(variance: number): string {
  if (variance >= 0) return 'bg-green-500'
  if (variance >= -5) return 'bg-yellow-500'
  return 'bg-red-500'
}

function getMarginBadgeClass(variance: number): string {
  if (variance >= 0) return 'border-green-300 bg-green-50 text-green-700'
  if (variance >= -5) return 'border-yellow-300 bg-yellow-50 text-yellow-700'
  return 'border-red-300 bg-red-50 text-red-700'
}

function getStatusBadgeClass(status: string): string {
  const classes: Record<string, string> = {
    'Not Started': 'border-slate-300 bg-slate-50 text-slate-700',
    'In Progress': 'border-blue-300 bg-blue-50 text-blue-700',
    'On Hold': 'border-yellow-300 bg-yellow-50 text-yellow-700',
    'Completed': 'border-green-300 bg-green-50 text-green-700',
    'Cancelled': 'border-red-300 bg-red-50 text-red-700',
  }
  return classes[status] || ''
}
