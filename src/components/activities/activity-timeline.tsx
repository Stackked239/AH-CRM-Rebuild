'use client'

import { Activity, ActivityType } from '@/types/database'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Phone,
  Mail,
  Users,
  MapPin,
  StickyNote,
  CheckSquare,
  MessageSquare,
  Clock,
  Calendar,
} from 'lucide-react'
import { cn, formatDateTime, formatDate } from '@/lib/utils'

const ACTIVITY_ICONS: Record<ActivityType, typeof Phone> = {
  call: Phone,
  email: Mail,
  meeting: Users,
  site_visit: MapPin,
  note: StickyNote,
  task: CheckSquare,
  sms: MessageSquare,
}

const ACTIVITY_COLORS: Record<ActivityType, string> = {
  call: 'bg-blue-100 text-blue-700',
  email: 'bg-purple-100 text-purple-700',
  meeting: 'bg-green-100 text-green-700',
  site_visit: 'bg-orange-100 text-orange-700',
  note: 'bg-gray-100 text-gray-700',
  task: 'bg-amber-100 text-amber-700',
  sms: 'bg-pink-100 text-pink-700',
}

interface ActivityItemProps {
  activity: Activity
  onToggleComplete?: (id: string, completed: boolean) => void
}

function ActivityItem({ activity, onToggleComplete }: ActivityItemProps) {
  const Icon = ACTIVITY_ICONS[activity.activity_type]
  const isTask = activity.activity_type === 'task'
  const isCompleted = activity.status === 'Completed'
  const isOverdue = isTask && !isCompleted && activity.due_date && new Date(activity.due_date) < new Date()

  const formatCallDuration = (seconds: number | null) => {
    if (!seconds) return null
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="flex gap-4">
      {/* Timeline indicator */}
      <div className="flex flex-col items-center">
        <div className={cn(
          'flex h-10 w-10 items-center justify-center rounded-full',
          ACTIVITY_COLORS[activity.activity_type]
        )}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 w-px bg-border mt-2" />
      </div>

      {/* Content */}
      <div className="flex-1 pb-6">
        <Card className={cn(isTask && isOverdue && 'border-destructive')}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {isTask && onToggleComplete && (
                    <Checkbox
                      checked={isCompleted}
                      onCheckedChange={(checked) => onToggleComplete(activity.id, checked as boolean)}
                      className="mr-1"
                    />
                  )}
                  <span className={cn(
                    'font-medium',
                    isCompleted && isTask && 'line-through text-muted-foreground'
                  )}>
                    {activity.subject}
                  </span>
                  <Badge variant="secondary" className={cn('text-xs', ACTIVITY_COLORS[activity.activity_type])}>
                    {activity.activity_type.replace('_', ' ')}
                  </Badge>
                  {isTask && activity.priority && (
                    <Badge variant={
                      activity.priority === 'High' ? 'destructive' :
                      activity.priority === 'Medium' ? 'default' : 'secondary'
                    } className="text-xs">
                      {activity.priority}
                    </Badge>
                  )}
                </div>

                {activity.description && (
                  <p className="text-sm text-muted-foreground mb-2 whitespace-pre-wrap">
                    {activity.description}
                  </p>
                )}

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDateTime(activity.created_at)}
                  </span>

                  {activity.call_duration_seconds && (
                    <span>Duration: {formatCallDuration(activity.call_duration_seconds)}</span>
                  )}

                  {activity.call_direction && (
                    <span className="capitalize">{activity.call_direction}</span>
                  )}

                  {isTask && activity.due_date && (
                    <span className={cn(
                      'flex items-center gap-1',
                      isOverdue && 'text-destructive'
                    )}>
                      <Calendar className="h-3 w-3" />
                      Due: {formatDate(activity.due_date)}
                      {isOverdue && ' (Overdue)'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

interface ActivityTimelineProps {
  activities: Activity[]
  onToggleComplete?: (id: string, completed: boolean) => void
  maxItems?: number
  showViewAll?: boolean
  viewAllHref?: string
}

export function ActivityTimeline({
  activities,
  onToggleComplete,
  maxItems,
  showViewAll,
  viewAllHref,
}: ActivityTimelineProps) {
  const displayedActivities = maxItems ? activities.slice(0, maxItems) : activities

  if (activities.length === 0) {
    return (
      <p className="text-muted-foreground text-sm text-center py-4">
        No activities recorded yet.
      </p>
    )
  }

  return (
    <div className="space-y-0">
      {displayedActivities.map((activity) => (
        <ActivityItem
          key={activity.id}
          activity={activity}
          onToggleComplete={onToggleComplete}
        />
      ))}

      {showViewAll && maxItems && activities.length > maxItems && viewAllHref && (
        <div className="pt-2 text-center">
          <Button variant="link" asChild>
            <a href={viewAllHref}>
              View all {activities.length} activities
            </a>
          </Button>
        </div>
      )}
    </div>
  )
}
