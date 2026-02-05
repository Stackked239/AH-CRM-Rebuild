import { Metadata } from 'next'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  DollarSign,
  Users,
  Target,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  AlertCircle,
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Dashboard | AH CRM',
  description: 'Executive sales health dashboard',
}

// Placeholder data - will be connected to real data later
const stats = [
  {
    title: 'Pipeline Value',
    value: '$2,450,000',
    change: '+12.5%',
    changeType: 'positive' as const,
    icon: DollarSign,
    description: 'Total active opportunities',
  },
  {
    title: 'Closed Won (MTD)',
    value: '$385,000',
    change: '+8.2%',
    changeType: 'positive' as const,
    icon: Target,
    description: 'Revenue this month',
  },
  {
    title: 'Win Rate',
    value: '42%',
    change: '-2.1%',
    changeType: 'negative' as const,
    icon: TrendingUp,
    description: 'Last 90 days',
  },
  {
    title: 'Active Opportunities',
    value: '47',
    change: '+5',
    changeType: 'positive' as const,
    icon: Users,
    description: 'In pipeline',
  },
]

const recentActivities = [
  {
    id: 1,
    type: 'proposal_sent',
    title: 'Proposal sent to Johnson Residence',
    time: '2 hours ago',
    amount: '$45,000',
  },
  {
    id: 2,
    type: 'meeting',
    title: 'Site visit scheduled - Smith Estate',
    time: '4 hours ago',
    amount: null,
  },
  {
    id: 3,
    type: 'won',
    title: 'Closed Won - Historic Downtown Project',
    time: '1 day ago',
    amount: '$125,000',
  },
  {
    id: 4,
    type: 'call',
    title: 'Follow-up call with Heritage Museum',
    time: '1 day ago',
    amount: null,
  },
]

const upcomingTasks = [
  {
    id: 1,
    title: 'Follow up on Johnson proposal',
    due: 'Today',
    priority: 'high',
    opportunity: 'Johnson Residence',
  },
  {
    id: 2,
    title: 'Prepare bid sheet for Colonial Inn',
    due: 'Tomorrow',
    priority: 'medium',
    opportunity: 'Colonial Inn Restoration',
  },
  {
    id: 3,
    title: 'Schedule site visit - Old Town Hall',
    due: 'In 3 days',
    priority: 'medium',
    opportunity: 'Old Town Hall',
  },
]

const stalledDeals = [
  {
    id: 1,
    name: 'University Library Windows',
    stage: 'ROM',
    days: 95,
    amount: '$280,000',
    type: 'Commercial',
  },
  {
    id: 2,
    name: 'Historic Bank Building',
    stage: 'Proposal Sent',
    days: 14,
    amount: '$165,000',
    type: 'Commercial',
  },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here's your sales health overview.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="flex items-center text-xs text-muted-foreground">
                  {stat.changeType === 'positive' ? (
                    <ArrowUpRight className="mr-1 h-4 w-4 text-green-500" />
                  ) : (
                    <ArrowDownRight className="mr-1 h-4 w-4 text-red-500" />
                  )}
                  <span
                    className={
                      stat.changeType === 'positive'
                        ? 'text-green-500'
                        : 'text-red-500'
                    }
                  >
                    {stat.change}
                  </span>
                  <span className="ml-1">{stat.description}</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates across your pipeline</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{activity.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.time}
                    </p>
                  </div>
                  {activity.amount && (
                    <Badge variant="secondary">{activity.amount}</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Tasks
            </CardTitle>
            <CardDescription>Tasks due in the next 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {task.opportunity}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        task.priority === 'high' ? 'destructive' : 'secondary'
                      }
                    >
                      {task.due}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stalled Deals Warning */}
      <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
            <AlertCircle className="h-5 w-5" />
            Stalled Deals Requiring Attention
          </CardTitle>
          <CardDescription className="text-yellow-700 dark:text-yellow-300">
            Opportunities that need follow-up based on stage aging
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stalledDeals.map((deal) => (
              <div
                key={deal.id}
                className="flex items-center justify-between rounded-lg bg-white p-3 dark:bg-yellow-900/20"
              >
                <div className="space-y-1">
                  <p className="font-medium">{deal.name}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline">{deal.stage}</Badge>
                    <span>{deal.type}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{deal.amount}</p>
                  <p
                    className={`text-sm ${
                      deal.days > 90 ? 'text-red-500' : 'text-yellow-600'
                    }`}
                  >
                    {deal.days} days in stage
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
