'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Plus, GripVertical, Trash2 } from 'lucide-react'
import type { PipelineStage, LeadSource, ActivityTypeConfig } from '@/lib/data/system-settings'
import {
  updatePipelineStageAction,
  createLeadSourceAction,
  updateLeadSourceAction,
  deleteLeadSourceAction,
  updateActivityTypeAction,
} from './actions'

interface SystemSettingsFormProps {
  pipelineStages: PipelineStage[]
  leadSources: LeadSource[]
  activityTypes: ActivityTypeConfig[]
  stageColors: { name: string; value: string }[]
}

export function SystemSettingsForm({
  pipelineStages,
  leadSources,
  activityTypes,
  stageColors,
}: SystemSettingsFormProps) {
  return (
    <Tabs defaultValue="pipeline" className="w-full">
      <TabsList>
        <TabsTrigger value="pipeline">Pipeline Stages</TabsTrigger>
        <TabsTrigger value="leads">Lead Sources</TabsTrigger>
        <TabsTrigger value="activities">Activity Types</TabsTrigger>
      </TabsList>

      <TabsContent value="pipeline" className="mt-6">
        <PipelineStagesSection stages={pipelineStages} colors={stageColors} />
      </TabsContent>

      <TabsContent value="leads" className="mt-6">
        <LeadSourcesSection sources={leadSources} />
      </TabsContent>

      <TabsContent value="activities" className="mt-6">
        <ActivityTypesSection types={activityTypes} />
      </TabsContent>
    </Tabs>
  )
}

// Pipeline Stages Section
function PipelineStagesSection({
  stages,
  colors,
}: {
  stages: PipelineStage[]
  colors: { name: string; value: string }[]
}) {
  const [editingStage, setEditingStage] = useState<PipelineStage | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [editForm, setEditForm] = useState({
    color: '',
    probability: 0,
  })

  const openEditDialog = (stage: PipelineStage) => {
    setEditingStage(stage)
    setEditForm({
      color: stage.color,
      probability: stage.probability,
    })
  }

  const handleSave = async () => {
    if (!editingStage) return
    setIsLoading(true)
    try {
      await updatePipelineStageAction(editingStage.id, {
        color: editForm.color,
        probability: editForm.probability,
      })
      setEditingStage(null)
    } catch (error) {
      console.error('Error updating stage:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pipeline Stages</CardTitle>
        <CardDescription>
          Configure the stages of your sales pipeline. Stage names are fixed but you can customize colors and probabilities.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">Order</TableHead>
                <TableHead>Stage Name</TableHead>
                <TableHead>Color</TableHead>
                <TableHead className="text-right">Probability</TableHead>
                <TableHead className="w-[70px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stages.map((stage) => (
                <TableRow key={stage.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                      {stage.display_order}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{stage.name}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: stage.color }}
                      />
                      <span className="text-sm text-muted-foreground">{stage.color}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{stage.probability}%</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditDialog(stage)}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Edit Stage Dialog */}
        <Dialog open={!!editingStage} onOpenChange={(open) => !open && setEditingStage(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Pipeline Stage</DialogTitle>
              <DialogDescription>
                Update color and probability for {editingStage?.name}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Color</Label>
                <Select
                  value={editForm.color}
                  onValueChange={(value) => setEditForm({ ...editForm, color: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a color" />
                  </SelectTrigger>
                  <SelectContent>
                    {colors.map((color) => (
                      <SelectItem key={color.value} value={color.value}>
                        <div className="flex items-center gap-2">
                          <div
                            className="h-4 w-4 rounded-full"
                            style={{ backgroundColor: color.value }}
                          />
                          {color.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="probability">Probability (%)</Label>
                <Input
                  id="probability"
                  type="number"
                  min="0"
                  max="100"
                  value={editForm.probability}
                  onChange={(e) =>
                    setEditForm({ ...editForm, probability: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingStage(null)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}

// Lead Sources Section
function LeadSourcesSection({ sources }: { sources: LeadSource[] }) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newSourceName, setNewSourceName] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleAdd = async () => {
    if (!newSourceName.trim()) return
    setIsLoading(true)
    try {
      await createLeadSourceAction(newSourceName.trim())
      setNewSourceName('')
      setIsAddDialogOpen(false)
    } catch (error) {
      console.error('Error creating lead source:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleActive = async (source: LeadSource) => {
    try {
      await updateLeadSourceAction(source.id, { is_active: !source.is_active })
    } catch (error) {
      console.error('Error updating lead source:', error)
    }
  }

  const handleDelete = async (source: LeadSource) => {
    try {
      await deleteLeadSourceAction(source.id)
    } catch (error) {
      console.error('Error deleting lead source:', error)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Lead Sources</CardTitle>
            <CardDescription>
              Manage the list of available lead sources for contacts and opportunities.
            </CardDescription>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Source
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Lead Source</DialogTitle>
                <DialogDescription>
                  Add a new lead source to the system.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <Label htmlFor="source_name">Source Name</Label>
                <Input
                  id="source_name"
                  value={newSourceName}
                  onChange={(e) => setNewSourceName(e.target.value)}
                  placeholder="e.g., LinkedIn"
                  className="mt-2"
                />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAdd} disabled={isLoading || !newSourceName.trim()}>
                  {isLoading ? 'Adding...' : 'Add Source'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Source Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sources.map((source) => (
                <TableRow key={source.id}>
                  <TableCell className="font-medium">{source.name}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={source.is_active}
                        onCheckedChange={() => handleToggleActive(source)}
                      />
                      <span className="text-sm text-muted-foreground">
                        {source.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(source)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {sources.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                    No lead sources configured
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

// Activity Types Section
function ActivityTypesSection({ types }: { types: ActivityTypeConfig[] }) {
  const handleToggleMeaningful = async (type: ActivityTypeConfig) => {
    try {
      await updateActivityTypeAction(type.id, { is_meaningful: !type.is_meaningful })
    } catch (error) {
      console.error('Error updating activity type:', error)
    }
  }

  const handleToggleActive = async (type: ActivityTypeConfig) => {
    try {
      await updateActivityTypeAction(type.id, { is_active: !type.is_active })
    } catch (error) {
      console.error('Error updating activity type:', error)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Types</CardTitle>
        <CardDescription>
          Configure activity types and which ones count as meaningful interactions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Activity Type</TableHead>
                <TableHead>Label</TableHead>
                <TableHead>Meaningful</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {types.map((type) => (
                <TableRow key={type.id}>
                  <TableCell>
                    <Badge variant="outline">{type.type}</Badge>
                  </TableCell>
                  <TableCell className="font-medium">{type.label}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={type.is_meaningful}
                        onCheckedChange={() => handleToggleMeaningful(type)}
                      />
                      <span className="text-sm text-muted-foreground">
                        {type.is_meaningful ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={type.is_active}
                        onCheckedChange={() => handleToggleActive(type)}
                      />
                      <span className="text-sm text-muted-foreground">
                        {type.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <p className="text-sm text-muted-foreground mt-4">
          Meaningful activities are used to calculate "days since last meaningful activity" metrics
          for opportunities and pipeline health monitoring.
        </p>
      </CardContent>
    </Card>
  )
}
