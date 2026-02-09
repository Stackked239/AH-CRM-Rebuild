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
import { PanelTop, MessageSquare, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TrackerShutter } from '@/types/database'
import { toggleShutterStatusAction, updateShutterNotesAction } from './actions'

interface ShutterTrackerProps {
  projectId: string
  shutters: TrackerShutter[]
}

type ShutterStatusField =
  | 'mill' | 'route' | 'assemble' | 'sand'
  | 'prime_done' | 'paint_done' | 'install_done'

const STATUS_COLUMNS: { key: ShutterStatusField; label: string; color: string }[] = [
  { key: 'mill', label: 'Mill', color: 'bg-slate-500' },
  { key: 'route', label: 'Route', color: 'bg-amber-500' },
  { key: 'assemble', label: 'Assemble', color: 'bg-orange-500' },
  { key: 'sand', label: 'Sand', color: 'bg-yellow-500' },
  { key: 'prime_done', label: 'Prime', color: 'bg-blue-500' },
  { key: 'paint_done', label: 'Paint', color: 'bg-purple-500' },
  { key: 'install_done', label: 'Installed', color: 'bg-green-500' },
]

export function ShutterTracker({ projectId, shutters }: ShutterTrackerProps) {
  const [isPending, startTransition] = useTransition()
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set())

  const handleStatusToggle = (
    shutter: TrackerShutter,
    field: ShutterStatusField,
    currentValue: boolean
  ) => {
    setPendingIds(prev => new Set(prev).add(`${shutter.id}-${field}`))

    startTransition(async () => {
      await toggleShutterStatusAction(shutter.id, projectId, field, !currentValue)
      setPendingIds(prev => {
        const next = new Set(prev)
        next.delete(`${shutter.id}-${field}`)
        return next
      })
    })
  }

  const handleNotesUpdate = (shutter: TrackerShutter, notes: string) => {
    startTransition(async () => {
      await updateShutterNotesAction(shutter.id, projectId, notes)
    })
  }

  // Calculate overall progress
  const totalProgress = shutters.length > 0
    ? Math.round(shutters.reduce((sum, s) => sum + s.pct_complete, 0) / shutters.length)
    : 0

  // Calculate total shutter count (some rows may have multiple shutters)
  const totalShutterCount = shutters.reduce((sum, s) => sum + (s.num_shutters || 1), 0)

  if (shutters.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <PanelTop className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p className="text-lg font-medium">No shutter trackers</p>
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
            <p className="text-sm text-muted-foreground">Tracker Rows</p>
            <p className="text-2xl font-bold">{shutters.length}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Shutters</p>
            <p className="text-lg font-semibold">{totalShutterCount}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Installed</p>
            <p className="text-lg font-semibold">
              {shutters.filter(s => s.install_done).length}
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
              <TableHead className="w-12">#</TableHead>
              <TableHead className="min-w-[150px]">Description</TableHead>
              <TableHead>Style</TableHead>
              <TableHead className="text-center">Count</TableHead>
              <TableHead className="text-center">Panels</TableHead>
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
            {shutters.map((shutter) => (
              <TableRow key={shutter.id}>
                <TableCell className="font-medium">{shutter.row_number}</TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{shutter.description || '-'}</span>
                    {shutter.window_reference && shutter.window_reference !== shutter.description && (
                      <span className="text-xs text-muted-foreground">
                        {shutter.window_reference}
                      </span>
                    )}
                    {shutter.floor && (
                      <span className="text-xs text-muted-foreground">
                        {shutter.floor}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {shutter.style ? (
                    <Badge variant="outline">{shutter.style}</Badge>
                  ) : '-'}
                </TableCell>
                <TableCell className="text-center">
                  {shutter.num_shutters || 1}
                </TableCell>
                <TableCell className="text-center">
                  {shutter.num_panels || '-'}
                </TableCell>
                {STATUS_COLUMNS.map(col => {
                  const isChecked = shutter[col.key]
                  const isPendingThis = pendingIds.has(`${shutter.id}-${col.key}`)

                  return (
                    <TableCell key={col.key} className="text-center">
                      <div className="flex justify-center">
                        {isPendingThis ? (
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        ) : (
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={() => handleStatusToggle(shutter, col.key, isChecked)}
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
                    <Progress value={shutter.pct_complete} className="h-2" />
                    <span className="text-xs text-muted-foreground w-8">
                      {shutter.pct_complete}%
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <NotesPopover
                    notes={shutter.notes}
                    onSave={(notes) => handleNotesUpdate(shutter, notes)}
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
            placeholder="Add notes about this shutter..."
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
