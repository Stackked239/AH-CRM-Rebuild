import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ArrowLeft,
  Layers,
  DoorOpen,
  PanelTop,
  RefreshCw,
  FileText,
  CheckCircle2,
} from 'lucide-react'
import { getProject } from '@/lib/data/projects'
import {
  getTrackerWindows,
  getTrackerDoors,
  getTrackerShutters,
  getTrackerSummary,
} from '@/lib/data/trackers'
import { formatCurrency, formatPercent, cn } from '@/lib/utils'
import type { ProjectStatus } from '@/types/database'
import { WindowTracker } from './window-tracker'
import { DoorTracker } from './door-tracker'
import { ShutterTracker } from './shutter-tracker'
import { InitializeTrackersButton } from './initialize-trackers-button'

interface TrackersPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: TrackersPageProps): Promise<Metadata> {
  const { id } = await params
  const project = await getProject(id)

  return {
    title: project ? `Trackers - ${project.name} | AH CRM` : 'Trackers Not Found',
    description: project ? `Progress trackers for ${project.name}` : 'Project not found',
  }
}

const STATUS_COLORS: Record<ProjectStatus, string> = {
  'Not Started': 'bg-slate-100 text-slate-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  'On Hold': 'bg-amber-100 text-amber-700',
  'Completed': 'bg-green-100 text-green-700',
  'Cancelled': 'bg-red-100 text-red-700',
}

export default async function TrackersPage({ params }: TrackersPageProps) {
  const { id } = await params
  const project = await getProject(id)

  if (!project) {
    notFound()
  }

  // Fetch all tracker data in parallel
  const [windows, doors, shutters, summary] = await Promise.all([
    getTrackerWindows(id),
    getTrackerDoors(id),
    getTrackerShutters(id),
    getTrackerSummary(id),
  ])

  const hasTrackers = windows.length > 0 || doors.length > 0 || shutters.length > 0

  // Calculate overall project progress
  const totalItems = summary.windows.total + summary.doors.total + summary.shutters.total
  const overallProgress = totalItems > 0
    ? Math.round(
        (summary.windows.total * summary.windows.pctComplete +
          summary.doors.total * summary.doors.pctComplete +
          summary.shutters.total * summary.shutters.pctComplete) /
          totalItems
      )
    : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/projects/${id}`}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">Progress Trackers</h1>
              <Badge className={cn(STATUS_COLORS[project.status])}>
                {project.status}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1">{project.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {project.bid_sheet_id && !hasTrackers && (
            <InitializeTrackersButton
              projectId={id}
              bidSheetId={project.bid_sheet_id}
            />
          )}
          {project.bid_sheet_id && (
            <Button variant="outline" asChild>
              <Link href={`/bid-sheets/${project.bid_sheet_id}`}>
                <FileText className="mr-2 h-4 w-4" />
                View Bid Sheet
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Progress Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallProgress}%</div>
            <div className="flex items-center gap-2 mt-2">
              <Progress value={overallProgress} className="flex-1 h-2" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {totalItems} total items
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Windows</CardTitle>
            <Layers className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.windows.total}</div>
            <div className="flex items-center gap-2 mt-2">
              <Progress value={summary.windows.pctComplete} className="flex-1 h-2" />
              <span className="text-xs text-muted-foreground">
                {summary.windows.pctComplete}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {summary.windows.installed} installed
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Doors</CardTitle>
            <DoorOpen className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.doors.total}</div>
            <div className="flex items-center gap-2 mt-2">
              <Progress value={summary.doors.pctComplete} className="flex-1 h-2" />
              <span className="text-xs text-muted-foreground">
                {summary.doors.pctComplete}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {summary.doors.installed} installed
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shutters</CardTitle>
            <PanelTop className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.shutters.total}</div>
            <div className="flex items-center gap-2 mt-2">
              <Progress value={summary.shutters.pctComplete} className="flex-1 h-2" />
              <span className="text-xs text-muted-foreground">
                {summary.shutters.pctComplete}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {summary.shutters.installed} installed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tracker Tabs */}
      {!hasTrackers ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              <RefreshCw className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium">No Trackers Initialized</h3>
              <p className="text-sm mt-2 max-w-md mx-auto">
                {project.bid_sheet_id
                  ? 'Click "Initialize Trackers" to create tracking rows from the bid sheet line items.'
                  : 'This project has no bid sheet linked. Link a bid sheet first to initialize trackers.'}
              </p>
              {!project.bid_sheet_id && (
                <Button variant="outline" asChild className="mt-4">
                  <Link href={`/projects/${id}/edit`}>
                    Link Bid Sheet
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="windows" className="space-y-4">
          <TabsList>
            <TabsTrigger value="windows" className="gap-2">
              <Layers className="h-4 w-4" />
              Windows ({windows.length})
            </TabsTrigger>
            <TabsTrigger value="doors" className="gap-2">
              <DoorOpen className="h-4 w-4" />
              Doors ({doors.length})
            </TabsTrigger>
            <TabsTrigger value="shutters" className="gap-2">
              <PanelTop className="h-4 w-4" />
              Shutters ({shutters.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="windows">
            <Card>
              <CardHeader>
                <CardTitle>Window Tracker</CardTitle>
                <CardDescription>
                  Track restoration progress for each window. Check boxes as work is completed.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <WindowTracker projectId={id} windows={windows} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="doors">
            <Card>
              <CardHeader>
                <CardTitle>Door Tracker</CardTitle>
                <CardDescription>
                  Track restoration progress for each door. Check boxes as work is completed.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DoorTracker projectId={id} doors={doors} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="shutters">
            <Card>
              <CardHeader>
                <CardTitle>Shutter Tracker</CardTitle>
                <CardDescription>
                  Track fabrication and installation progress for each shutter set.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ShutterTracker projectId={id} shutters={shutters} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
