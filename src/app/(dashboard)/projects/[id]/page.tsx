import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  DollarSign,
  Edit,
  FileText,
  FolderKanban,
  Home,
  MapPin,
  PlayCircle,
  PauseCircle,
  CheckCircle2,
  User,
  ExternalLink,
  Layers,
  DoorOpen,
  PanelTop,
} from 'lucide-react'
import {
  getProject,
  getProjectWindows,
  getProjectDoors,
  getProjectShutters,
} from '@/lib/data/projects'
import { formatCurrency, formatDate, formatPercent, cn } from '@/lib/utils'
import type { ProjectStatus } from '@/types/database'
import { ProjectStatusSelect } from './project-status-select'

interface ProjectDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const project = await getProject(id)

  return {
    title: project ? `${project.name} | AH CRM` : 'Project Not Found',
    description: project ? `Project details for ${project.name}` : 'Project not found',
  }
}

const STATUS_COLORS: Record<ProjectStatus, string> = {
  'Not Started': 'bg-slate-100 text-slate-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  'On Hold': 'bg-amber-100 text-amber-700',
  'Completed': 'bg-green-100 text-green-700',
  'Cancelled': 'bg-red-100 text-red-700',
}

const STATUS_ICONS: Record<ProjectStatus, typeof Clock> = {
  'Not Started': Clock,
  'In Progress': PlayCircle,
  'On Hold': PauseCircle,
  'Completed': CheckCircle2,
  'Cancelled': Clock,
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = await params
  const project = await getProject(id)

  if (!project) {
    notFound()
  }

  // Fetch bid sheet line items
  const [windows, doors, shutters] = await Promise.all([
    getProjectWindows(id),
    getProjectDoors(id),
    getProjectShutters(id),
  ])

  const StatusIcon = STATUS_ICONS[project.status]
  const address = project.opportunity?.account
    ? [
        project.opportunity.account.shipping_street,
        project.opportunity.account.shipping_city,
        project.opportunity.account.shipping_state,
        project.opportunity.account.shipping_postal_code,
      ].filter(Boolean).join(', ')
    : null

  const progressPct = project.proposal_price
    ? Math.round(((project.total_work_completed || 0) / project.proposal_price) * 100)
    : 0

  const hoursUsedPct = project.total_budgeted_hrs
    ? Math.round(((project.total_actual_hrs || 0) / project.total_budgeted_hrs) * 100)
    : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/projects">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
              <Badge className={cn('gap-1', STATUS_COLORS[project.status])}>
                <StatusIcon className="h-3 w-3" />
                {project.status}
              </Badge>
            </div>
            {address && (
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                <MapPin className="h-4 w-4" />
                {address}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ProjectStatusSelect projectId={project.id} currentStatus={project.status} />
          <Button variant="outline" asChild>
            <Link href={`/projects/${project.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Proposal Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(project.proposal_price)}</div>
            <p className="text-xs text-muted-foreground">
              Target margin: {formatPercent(project.target_margin)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Work Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(project.total_work_completed)}</div>
            <div className="flex items-center gap-2 mt-2">
              <Progress value={progressPct} className="flex-1 h-2" />
              <span className="text-xs text-muted-foreground">{progressPct}%</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {project.total_actual_hrs || 0} / {project.total_budgeted_hrs || 0}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Progress
                value={hoursUsedPct}
                className={cn('flex-1 h-2', hoursUsedPct > 90 ? '[&>div]:bg-red-500' : '')}
              />
              <span className="text-xs text-muted-foreground">{hoursUsedPct}%</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gross Margin</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={cn(
              'text-2xl font-bold',
              project.gross_margin && project.gross_margin >= (project.target_margin || 0.60)
                ? 'text-green-600'
                : project.gross_margin
                ? 'text-amber-600'
                : ''
            )}>
              {project.gross_margin ? formatPercent(project.gross_margin) : '-'}
            </div>
            <p className="text-xs text-muted-foreground">
              Target: {formatPercent(project.target_margin)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Tabs for Windows, Doors, Shutters */}
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview" className="gap-2">
                <FolderKanban className="h-4 w-4" />
                Overview
              </TabsTrigger>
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

            <TabsContent value="overview">
              <Card>
                <CardHeader>
                  <CardTitle>Project Details</CardTitle>
                  <CardDescription>Budget and timeline information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Budget Info */}
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Materials Budget</p>
                      <p className="text-xl font-semibold">{formatCurrency(project.materials_budget)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Labor Budget</p>
                      <p className="text-xl font-semibold">{formatCurrency(project.labor_budget)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Carpentry Hours</p>
                      <p className="text-xl font-semibold">{project.total_carpentry_hrs || 0} hrs</p>
                    </div>
                  </div>

                  <Separator />

                  {/* Timeline */}
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Start Date</p>
                      <p>{project.start_date ? formatDate(project.start_date) : '-'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Target End</p>
                      <p>{project.target_end_date ? formatDate(project.target_end_date) : '-'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Actual End</p>
                      <p>{project.actual_end_date ? formatDate(project.actual_end_date) : '-'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="windows">
              <Card>
                <CardHeader>
                  <CardTitle>Windows</CardTitle>
                  <CardDescription>
                    Window line items from the bid sheet. Trackers will show progress on each.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {windows.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Layers className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No windows in the bid sheet.</p>
                      {project.bid_sheet_id && (
                        <Button variant="link" asChild className="mt-2">
                          <Link href={`/bid-sheets/${project.bid_sheet_id}`}>
                            View Bid Sheet
                          </Link>
                        </Button>
                      )}
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>#</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Room / Floor</TableHead>
                          <TableHead>Treatment</TableHead>
                          <TableHead>Size</TableHead>
                          <TableHead className="text-right">Count</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {windows.map((window) => (
                          <TableRow key={window.id}>
                            <TableCell>{window.row_number}</TableCell>
                            <TableCell>{window.description || '-'}</TableCell>
                            <TableCell>
                              {[window.room, window.floor].filter(Boolean).join(' / ') || '-'}
                            </TableCell>
                            <TableCell>
                              {window.treatment ? (
                                <Badge variant="outline">{window.treatment}</Badge>
                              ) : '-'}
                            </TableCell>
                            <TableCell>
                              {window.width && window.length
                                ? `${window.width}" x ${window.length}"`
                                : '-'}
                            </TableCell>
                            <TableCell className="text-right">{window.count}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="doors">
              <Card>
                <CardHeader>
                  <CardTitle>Doors</CardTitle>
                  <CardDescription>
                    Door line items from the bid sheet.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {doors.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <DoorOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No doors in the bid sheet.</p>
                      {project.bid_sheet_id && (
                        <Button variant="link" asChild className="mt-2">
                          <Link href={`/bid-sheets/${project.bid_sheet_id}`}>
                            View Bid Sheet
                          </Link>
                        </Button>
                      )}
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>#</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Treatment</TableHead>
                          <TableHead>Size</TableHead>
                          <TableHead>Lites / Panels</TableHead>
                          <TableHead className="text-right">Count</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {doors.map((door) => (
                          <TableRow key={door.id}>
                            <TableCell>{door.row_number}</TableCell>
                            <TableCell>{door.description || '-'}</TableCell>
                            <TableCell>
                              {door.treatment ? (
                                <Badge variant="outline">{door.treatment}</Badge>
                              ) : '-'}
                            </TableCell>
                            <TableCell>
                              {door.width && door.length
                                ? `${door.width}" x ${door.length}"`
                                : '-'}
                            </TableCell>
                            <TableCell>
                              {door.num_lites > 0 || door.num_panels > 0
                                ? `${door.num_lites}L / ${door.num_panels}P`
                                : '-'}
                            </TableCell>
                            <TableCell className="text-right">{door.count}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="shutters">
              <Card>
                <CardHeader>
                  <CardTitle>Shutters</CardTitle>
                  <CardDescription>
                    Shutter line items from the bid sheet.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {shutters.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <PanelTop className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No shutters in the bid sheet.</p>
                      {project.bid_sheet_id && (
                        <Button variant="link" asChild className="mt-2">
                          <Link href={`/bid-sheets/${project.bid_sheet_id}`}>
                            View Bid Sheet
                          </Link>
                        </Button>
                      )}
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>#</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Style</TableHead>
                          <TableHead>Room / Floor</TableHead>
                          <TableHead>Panels</TableHead>
                          <TableHead className="text-right">Count</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {shutters.map((shutter) => (
                          <TableRow key={shutter.id}>
                            <TableCell>{shutter.row_number}</TableCell>
                            <TableCell>{shutter.description || '-'}</TableCell>
                            <TableCell>
                              {shutter.style ? (
                                <Badge variant="outline">{shutter.style}</Badge>
                              ) : '-'}
                            </TableCell>
                            <TableCell>
                              {[shutter.room, shutter.floor].filter(Boolean).join(' / ') || '-'}
                            </TableCell>
                            <TableCell>{shutter.num_panels_per_shutter}</TableCell>
                            <TableCell className="text-right">{shutter.num_shutters}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full" asChild>
                <Link href={`/projects/${project.id}/trackers`}>
                  <FolderKanban className="mr-2 h-4 w-4" />
                  Progress Trackers
                </Link>
              </Button>
              {project.bid_sheet_id && (
                <Button className="w-full" variant="outline" asChild>
                  <Link href={`/bid-sheets/${project.bid_sheet_id}`}>
                    <FileText className="mr-2 h-4 w-4" />
                    View Bid Sheet
                  </Link>
                </Button>
              )}
              {project.opportunity_id && (
                <Button className="w-full" variant="outline" asChild>
                  <Link href={`/opportunities/${project.opportunity_id}`}>
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View Opportunity
                  </Link>
                </Button>
              )}
              <Button className="w-full" variant="outline" asChild>
                <Link href={`/activities/new?related_to=project&related_id=${project.id}`}>
                  Log Activity
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Related Account */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {project.opportunity?.opportunity_type === 'Commercial' ? (
                  <Building2 className="h-5 w-5" />
                ) : (
                  <Home className="h-5 w-5" />
                )}
                Account
              </CardTitle>
            </CardHeader>
            <CardContent>
              {project.opportunity?.account ? (
                <div className="space-y-2">
                  <Link
                    href={`/accounts/${project.opportunity.account.id}`}
                    className="font-medium text-primary hover:underline block"
                  >
                    {project.opportunity.account.name}
                  </Link>
                  {project.opportunity.account.phone && (
                    <p className="text-sm text-muted-foreground">
                      {project.opportunity.account.phone}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground">No account linked</p>
              )}
            </CardContent>
          </Card>

          {/* Primary Contact */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Primary Contact
              </CardTitle>
            </CardHeader>
            <CardContent>
              {project.opportunity?.primary_contact ? (
                <Link
                  href={`/contacts/${project.opportunity.primary_contact.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {project.opportunity.primary_contact.full_name}
                </Link>
              ) : (
                <p className="text-muted-foreground">No contact linked</p>
              )}
            </CardContent>
          </Card>

          {/* Project Manager */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Project Manager
              </CardTitle>
            </CardHeader>
            <CardContent>
              {project.project_manager ? (
                <div className="space-y-1">
                  <p className="font-medium">{project.project_manager.full_name}</p>
                  <p className="text-sm text-muted-foreground">{project.project_manager.email}</p>
                </div>
              ) : (
                <p className="text-muted-foreground">No manager assigned</p>
              )}
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Created</span>
                <span>{formatDate(project.created_at)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Last Updated</span>
                <span>{formatDate(project.updated_at)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
