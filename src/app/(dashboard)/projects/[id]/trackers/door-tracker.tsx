'use client'

import { useState, useTransition } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { DoorOpen, MessageSquare, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TrackerDoor } from '@/types/database'
import { toggleDoorStatusAction, updateDoorNotesAction } from './actions'

interface DoorTrackerProps {
  projectId: string
  doors: TrackerDoor[]
}

type DoorStatusField =
  | 'jamb_done' | 'scraped' | 'repair' | 'sand' | 'prime'
  | 'paint_1' | 'paint_2' | 'hardware_done' | 'slab_in'
  | 'ws_done' | 'trim_done' | 'installed'

const STATUS_COLUMNS: { key: DoorStatusField; label: string; color: string }[] = [
  { key: 'jamb_done', label: 'Jamb', color: 'bg-slate-500' },
  { key: 'scraped', label: 'Scraped', color: 'bg-slate-400' },
  { key: 'repair', label: 'Repair', color: 'bg-orange-500' },
  { key: 'sand', label: 'Sand', color: 'bg-amber-500' },
  { key: 'prime', label: 'Prime', color: 'bg-yellow-500' },
  { key: 'paint_1', label: 'Paint 1', color: 'bg-blue-400' },
  { key: 'paint_2', label: 'Paint 2', color: 'bg-blue-500' },
  { key: 'hardware_done', label: 'Hardware', color: 'bg-purple-500' },
  { key: 'slab_in', label: 'Slab In', color: 'bg-indigo-500' },
  { key: 'ws_done', label: 'W/S', color: 'bg-cyan-500' },
  { key: 'trim_done', label: 'Trim', color: 'bg-teal-500' },
  { key: 'installed', label: 'Installed', color: 'bg-green-500' },
]

export function DoorTracker({ projectId, doors }: DoorTrackerProps) {
  const [isPending, startTransition] = useTransition()
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set())

  const handleStatusToggle = (
    door: TrackerDoor,
    field: DoorStatusField,
    currentValue: boolean
  ) => {
    setPendingIds(prev => new Set(prev).add(`${door.id}-${field}`))

    startTransition(async () => {
      await toggleDoorStatusAction(door.id, projectId, field, !currentValue)
      setPendingIds(prev => {
        const next = new Set(prev)
        next.delete(`${door.id}-${field}`)
        return next
      })
    })
  }

  const handleNotesUpdate = (door: TrackerDoor, notes: string) => {
    startTransition(async () => {
      await updateDoorNotesAction(door.id, projectId, notes)
    })
  }

  // Calculate overall progress
  const totalProgress = doors.length > 0
    ? Math.round(doors.reduce((sum, d) => sum + d.pct_complete, 0) / doors.length)
    : 0

  if (doors.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <DoorOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p className="text-lg font-medium">No door trackers</p>
        <p className="text-sm mt-1">
          Initialize trackers from the bid sheet to start tracking progress.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-sm text-muted-foreground">Total Doors</p>
            <p className="text-2xl font-bold">{doors.length}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Installed</p>
            <p className="text-lg font-semibold">
              {doors.filter(d => d.installed).length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Overall Progress</span>
          <Progress value={totalProgress} className="w-32 h-3" />
          <span className="text-sm font-medium">{totalProgress}%</span>
        </div>
      </div>

      {/* Grid */}
      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-12 sticky left-0 bg-muted/50">#</TableHead>
              <TableHead className="min-w-[150px] sticky left-12 bg-muted/50">Description</TableHead>
              <TableHead>Treatment</TableHead>
              {STATUS_COLUMNS.map(col => (
                <TableHead key={col.key} className="text-center w-16">
                  <div className="flex flex-col items-center gap-1">
                    <div className={cn('w-2 h-2 rounded-full', col.color)} />
                    <span className="text-[10px] leading-tight">{col.label}</span>
                  </div>
                </TableHead>
              ))}
              <TableHead className="text-center w-24">Progress</TableHead>
              <TableHead className="w-12">Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {doors.map((door) => (
              <TableRow key={door.id}>
                <TableCell className="font-medium sticky left-0 bg-background">
                  {door.row_number}
                </TableCell>
                <TableCell className="sticky left-12 bg-background">
                  <div className="flex flex-col">
                    <span>{door.description || '-'}</span>
                    {door.glass && (
                      <span className="text-xs text-muted-foreground">
                        Glass: {door.glass}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {door.treatment ? (
                    <Badge variant="outline">{door.treatment}</Badge>
                  ) : '-'}
                </TableCell>
                {STATUS_COLUMNS.map(col => {
                  const isChecked = door[col.key]
                  const isPendingThis = pendingIds.has(`${door.id}-${col.key}`)

                  return (
                    <TableCell key={col.key} className="text-center">
                      <div className="flex justify-center">
                        {isPendingThis ? (
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        ) : (
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={() => handleStatusToggle(door, col.key, isChecked)}
                            className={cn(
                              'transition-colors',
                              isChecked && col.color.replace('bg-', 'data-[state=checked]:bg-')
                            )}
                          />
                        )}
                      </div>
                    </TableCell>
                  )
                })}
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Progress value={door.pct_complete} className="h-2" />
                    <span className="text-xs text-muted-foreground w-8">
                      {door.pct_complete}%
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <NotesPopover
                    notes={door.notes}
                    onSave={(notes) => handleNotesUpdate(door, notes)}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

interface NotesPopoverProps {
  notes: string | null
  onSave: (notes: string) => void
}

function NotesPopover({ notes, onSave }: NotesPopoverProps) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(notes || '')

  const handleSave = () => {
    onSave(value)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'h-8 w-8',
            notes && 'text-blue-600'
          )}
        >
          <MessageSquare className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-3">
          <h4 className="font-medium">Notes</h4>
          <Textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Add notes about this door..."
            rows={3}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave}>
              Save
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
