import { Metadata } from 'next'
import Link from 'next/link'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  DollarSign,
  Users,
  Target,
  TrendingUp,
  Calendar,
  Plus,
  FileText,
  Building,
  Phone,
  Mail,
  MapPin,
  ClipboardList,
  ArrowRight,
  Briefcase,
} from 'lucide-react'
import {
  getDashboardData,
  formatCurrency,
  formatRelativeDate,
  getActivityTypeInfo,
} from '@/lib/data/dashboard'

export const metadata: Metadata = {
  title: 'Dashboard | AH CRM',
  description: 'Executive sales health dashboard',
}

export default async function DashboardPage() {
  const { metrics, recentActivities, upcomingTasks, opportunitiesByStage } =
    await getDashboardData()

  // Filter to only open pipeline stages for the chart
  const pipelineStages = opportunitiesByStage.filter(
    s => s.stage !== 'Closed Won' && s.stage !== 'Closed Lost'
  )
  const maxPipelineValue = Math.max(...pipelineStages.map(s => s.value), 1)

  // Get closed stages for stats
  const closedWon = opportunitiesByStage.find(s => s.stage === 'Closed Won')
  const closedLost = opportunitiesByStage.find(s => s.stage === 'Closed Lost')

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's your sales health overview.
          </p>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Pipeline Value */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(metrics.totalPipelineValue)}
            </div>
            <p className="text-xs text-muted-foreground">
              {metrics.openOpportunities} open opportunities
            </p>
          </CardContent>
        </Card>

        {/* Monthly Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(metrics.monthlyRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">
              Closed won this month
            </p>
          </CardContent>
        </Card>

        {/* Active Projects */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeProjects}</div>
            <p className="text-xs text-muted-foreground">Currently in progress</p>
          </CardContent>
        </Card>

        {/* Pending Proposals */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Proposals</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.pendingProposals}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting customer response
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/contacts/new">
                <Plus className="mr-2 h-4 w-4" />
                New Contact
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/opportunities/new">
                <Plus className="mr-2 h-4 w-4" />
                New Opportunity
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/bid-sheets/new">
                <Plus className="mr-2 h-4 w-4" />
                New Bid Sheet
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/opportunities">
                <TrendingUp className="mr-2 h-4 w-4" />
                View Pipeline
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest updates across your pipeline</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/calendar">
                View all
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentActivities.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No recent activities
              </p>
            ) : (
              <div className="space-y-4">
                {recentActivities.map(activity => {
                  const typeInfo = getActivityTypeInfo(activity.type)
                  const ActivityIcon =
                    activity.type === 'call'
                      ? Phone
                      : activity.type === 'email'
                        ? Mail
                        : activity.type === 'site_visit'
                          ? MapPin
                          : activity.type === 'task'
                            ? ClipboardList
                            : Building

                  return (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 border-b pb-3 last:border-0 last:pb-0"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                        <ActivityIcon className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={typeInfo.color}>
                            {typeInfo.label}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatRelativeDate(activity.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm font-medium">{activity.subject}</p>
                        {activity.relatedToName && (
                          <Link
                            href={`/${activity.relatedToType === 'opportunity' ? 'opportunities' : activity.relatedToType + 's'}/${activity.relatedToId}`}
                            className="text-xs text-muted-foreground hover:text-primary hover:underline"
                          >
                            {activity.relatedToName}
                          </Link>
                        )}
                      </div>
                      {activity.amount && (
                        <Badge variant="secondary">
                          {formatCurrency(activity.amount)}
                        </Badge>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Upcoming Tasks
              </CardTitle>
              <CardDescription>Tasks due soon</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/calendar">
                View all
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {upcomingTasks.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No upcoming tasks
              </p>
            ) : (
              <div className="space-y-4">
                {upcomingTasks.map(task => {
                  const dueDate = new Date(task.dueDate)
                  const isOverdue = dueDate < new Date()
                  const isToday =
                    dueDate.toDateString() === new Date().toDateString()

                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-medium">{task.subject}</p>
                        {task.relatedToName && (
                          <Link
                            href={`/${task.relatedToType === 'opportunity' ? 'opportunities' : task.relatedToType + 's'}/${task.relatedToId}`}
                            className="text-xs text-muted-foreground hover:text-primary hover:underline"
                          >
                            {task.relatedToName}
                          </Link>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {task.priority && (
                          <Badge
                            variant={
                              task.priority === 'High'
                                ? 'destructive'
                                : task.priority === 'Medium'
                                  ? 'default'
                                  : 'secondary'
                            }
                            className="text-xs"
                          >
                            {task.priority}
                          </Badge>
                        )}
                        <Badge
                          variant={
                            isOverdue
                              ? 'destructive'
                              : isToday
                                ? 'default'
                                : 'secondary'
                          }
                        >
                          {formatRelativeDate(task.dueDate)}
                        </Badge>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pipeline by Stage */}
      <Card>
        <CardHeader>
          <CardTitle>Pipeline by Stage</CardTitle>
          <CardDescription>
            Opportunity distribution across sales stages
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pipelineStages.map(stage => {
              const percentage = (stage.value / maxPipelineValue) * 100

              return (
                <div key={stage.stage} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{stage.stage}</span>
                      <Badge variant="outline" className="text-xs">
                        {stage.count}
                      </Badge>
                    </div>
                    <span className="text-muted-foreground">
                      {formatCurrency(stage.value)}
                    </span>
                  </div>
                  <Progress value={percentage} className="h-2" />
                </div>
              )
            })}
          </div>

          {/* Closed Stats */}
          <div className="mt-6 grid grid-cols-2 gap-4 border-t pt-4">
            <div className="flex items-center justify-between rounded-lg bg-green-50 p-3 dark:bg-green-950">
              <div>
                <p className="text-sm font-medium text-green-800 dark:text-green-200">
                  Closed Won
                </p>
                <p className="text-xs text-green-600 dark:text-green-400">
                  {closedWon?.count || 0} deals
                </p>
              </div>
              <p className="text-lg font-bold text-green-800 dark:text-green-200">
                {formatCurrency(closedWon?.value || 0)}
              </p>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-red-50 p-3 dark:bg-red-950">
              <div>
                <p className="text-sm font-medium text-red-800 dark:text-red-200">
                  Closed Lost
                </p>
                <p className="text-xs text-red-600 dark:text-red-400">
                  {closedLost?.count || 0} deals
                </p>
              </div>
              <p className="text-lg font-bold text-red-800 dark:text-red-200">
                {formatCurrency(closedLost?.value || 0)}
              </p>
            </div>
          </div>

          {/* Conversion Rate */}
          <div className="mt-4 flex items-center justify-between rounded-lg bg-muted p-4">
            <div>
              <p className="text-sm font-medium">Win Rate</p>
              <p className="text-xs text-muted-foreground">
                Based on closed opportunities
              </p>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp
                className={`h-5 w-5 ${metrics.conversionRate >= 40 ? 'text-green-500' : 'text-yellow-500'}`}
              />
              <span className="text-2xl font-bold">{metrics.conversionRate}%</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
