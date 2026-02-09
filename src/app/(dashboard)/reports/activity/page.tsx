import { Metadata } from 'next'
import { getActivityReport } from '@/lib/data/reports'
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
import { ActivityFilters } from './activity-filters'
import { Phone, Mail, Calendar, MapPin, Activity } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Activity Report | AH CRM',
  description: 'View calls, emails, meetings by rep per period',
}

interface PageProps {
  searchParams: Promise<{ startDate?: string; endDate?: string }>
}

export default async function ActivityReportPage({ searchParams }: PageProps) {
  const params = await searchParams
  const { startDate, endDate } = params
  const report = await getActivityReport(startDate, endDate)

  const repChartData = report.byRep.map((rep) => ({
    label: rep.repName,
    value: rep.total,
  }))

  const typeColors: Record<string, string> = {
    call: '#3b82f6',
    email: '#22c55e',
    meeting: '#a855f7',
    site_visit: '#f97316',
    task: '#eab308',
    note: '#6b7280',
    sms: '#6366f1',
  }

  const pieData = report.byType.map((t) => ({
    label: t.type.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    value: t.count,
    color: typeColors[t.type] || '#6b7280',
  }))

  // Prepare export data
  const exportData = report.byRep.map((r) => ({
    rep: r.repName,
    calls: r.calls,
    emails: r.emails,
    meetings: r.meetings,
    siteVisits: r.siteVisits,
    tasks: r.tasks,
    total: r.total,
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
            <span>Activity Report</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Activity Report</h1>
          <p className="text-muted-foreground">
            Calls, emails, meetings by rep per period
          </p>
        </div>
        <ExportButton data={exportData} filename="activity-report" />
      </div>

      {/* Date Filter */}
      <Card>
        <CardContent className="pt-6">
          <ActivityFilters />
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <ReportCardGrid columns={4}>
        <ReportCard
          title="Total Activities"
          value={report.totals.total}
          icon={Activity}
          subtitle="All activity types"
        />
        <ReportCard
          title="Calls"
          value={report.totals.calls}
          icon={Phone}
          subtitle={`${report.totals.total > 0 ? Math.round((report.totals.calls / report.totals.total) * 100) : 0}% of total`}
        />
        <ReportCard
          title="Emails"
          value={report.totals.emails}
          icon={Mail}
          subtitle={`${report.totals.total > 0 ? Math.round((report.totals.emails / report.totals.total) * 100) : 0}% of total`}
        />
        <ReportCard
          title="Site Visits"
          value={report.totals.siteVisits}
          icon={MapPin}
          subtitle={`${report.totals.total > 0 ? Math.round((report.totals.siteVisits / report.totals.total) * 100) : 0}% of total`}
        />
      </ReportCardGrid>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <ChartContainer title="Activities by Rep" description="Total activities per sales rep">
          {report.byRep.length > 0 ? (
            <SimpleBarChart data={repChartData} />
          ) : (
            <div className="flex h-[200px] items-center justify-center text-muted-foreground">
              No activities found for selected period
            </div>
          )}
        </ChartContainer>

        <ChartContainer title="Activity Distribution" description="Breakdown by activity type">
          {report.byType.length > 0 ? (
            <SimplePieChart data={pieData} />
          ) : (
            <div className="flex h-[200px] items-center justify-center text-muted-foreground">
              No activities found for selected period
            </div>
          )}
        </ChartContainer>
      </div>

      {/* Activity by Rep Table */}
      <Card>
        <CardHeader>
          <CardTitle>Activities by Sales Rep</CardTitle>
        </CardHeader>
        <CardContent>
          {report.byRep.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No activities found for the selected period
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sales Rep</TableHead>
                  <TableHead className="text-right">Calls</TableHead>
                  <TableHead className="text-right">Emails</TableHead>
                  <TableHead className="text-right">Meetings</TableHead>
                  <TableHead className="text-right">Site Visits</TableHead>
                  <TableHead className="text-right">Tasks</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.byRep.map((rep) => (
                  <TableRow key={rep.repId}>
                    <TableCell className="font-medium">{rep.repName}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                        {rep.calls}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                        {rep.emails}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-300">
                        {rep.meetings}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-300">
                        {rep.siteVisits}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
                        {rep.tasks}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">{rep.total}</TableCell>
                  </TableRow>
                ))}
                <TableRow className="font-bold bg-muted/50">
                  <TableCell>Total</TableCell>
                  <TableCell className="text-right">{report.totals.calls}</TableCell>
                  <TableCell className="text-right">{report.totals.emails}</TableCell>
                  <TableCell className="text-right">{report.totals.meetings}</TableCell>
                  <TableCell className="text-right">{report.totals.siteVisits}</TableCell>
                  <TableCell className="text-right">{report.totals.tasks}</TableCell>
                  <TableCell className="text-right">{report.totals.total}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Activity Type Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Type Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
            {report.byType.map((type) => (
              <div
                key={type.type}
                className="flex flex-col items-center p-4 rounded-lg border"
              >
                <div
                  className="h-10 w-10 rounded-full flex items-center justify-center mb-2"
                  style={{ backgroundColor: `${typeColors[type.type]}20` }}
                >
                  {getActivityIcon(type.type)}
                </div>
                <span className="text-2xl font-bold">{type.count}</span>
                <span className="text-sm text-muted-foreground capitalize">
                  {type.type.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function getActivityIcon(type: string) {
  const iconClass = 'h-5 w-5'
  switch (type) {
    case 'call':
      return <Phone className={`${iconClass} text-blue-600`} />
    case 'email':
      return <Mail className={`${iconClass} text-green-600`} />
    case 'meeting':
      return <Calendar className={`${iconClass} text-purple-600`} />
    case 'site_visit':
      return <MapPin className={`${iconClass} text-orange-600`} />
    default:
      return <Activity className={`${iconClass} text-gray-600`} />
  }
}
