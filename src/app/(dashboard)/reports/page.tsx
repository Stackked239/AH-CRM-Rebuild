import { Metadata } from 'next'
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
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Reports | AH CRM',
  description: 'Analytics and reporting',
}

const prebuiltReports = [
  {
    title: 'Sales Pipeline Report',
    description: 'Current pipeline value by stage, owner, type',
    icon: TrendingUp,
  },
  {
    title: 'Win/Loss Analysis',
    description: 'Closed deals by source, type, rep with win rate',
    icon: Target,
  },
  {
    title: 'Revenue Report',
    description: 'Closed Won revenue by period',
    icon: DollarSign,
  },
  {
    title: 'Activity Report',
    description: 'Calls, emails, meetings by rep per period',
    icon: Clock,
  },
  {
    title: 'Lead Source Analysis',
    description: 'Conversion rates and revenue by lead source',
    icon: Users,
  },
  {
    title: 'Project Profitability',
    description: 'Actual vs budgeted hours and costs',
    icon: BarChart3,
  },
]

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">
            Analytics and insights for your business
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Custom Report
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {prebuiltReports.map((report) => {
          const Icon = report.icon
          return (
            <Card key={report.title} className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Icon className="h-5 w-5 text-primary" />
                  {report.title}
                </CardTitle>
                <CardDescription>{report.description}</CardDescription>
              </CardHeader>
            </Card>
          )
        })}
      </div>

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
          <p className="text-muted-foreground">
            Custom report builder will be implemented here. Features include:
            object selection, field/column selection, filter conditions (AND/OR),
            grouping, aggregations, chart types, save & share, schedule email delivery,
            and export to CSV/PDF.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
