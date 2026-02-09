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
import { Layers, MessageSquare, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TrackerWindow } from '@/lib/data/trackers'
import { toggleWindowStatusAction, updateWindowNotesAction } from './actions'

interface WindowTrackerProps {
  projectId: string
  windows: TrackerWindow[]
}

type WindowStatusField = 'removed' | 'at_shop' | 'restored' | 'glazed' | 'installed'

const STATUS_COLUMNS: { key: WindowStatusField; label: string; color: string }[] = [
  { key: 'removed', label: 'Removed', color: 'bg-slate-500' },
  { key: 'at_shop', label: 'At Shop', color: 'bg-blue-500' },
  { key: 'restored', label: 'Restored', color: 'bg-amber-500' },
  { key: 'glazed', label: 'Glazed', color: 'bg-purple-500' },
  { key: 'installed', label: 'Installed', color: 'bg-green-500' },
]

export function WindowTracker({ projectId, windows }: WindowTrackerProps) {
  const [isPending, startTransition] = useTransition()
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set())

  const handleStatusToggle = (
    window: TrackerWindow,
    field: WindowStatusField,
    currentValue: boolean
  ) => {
    setPendingIds(prev => new Set(prev).add(`${window.id}-${field}`))

    startTransition(async () => {
      await toggleWindowStatusAction(window.id, projectId, field, !currentValue)
      setPendingIds(prev => {
        const next = new Set(prev)
        next.delete(`${window.id}-${field}`)
        return next
      })
    })
  }

  const handleNotesUpdate = (window: TrackerWindow, notes: string) => {
    startTransition(async () => {
      await updateWindowNotesAction(window.id, projectId, notes)
    })
  }

  // Calculate overall progress
  const totalProgress = windows.length > 0
    ? Math.round(windows.reduce((sum, w) => sum + w.pct_complete, 0) / windows.length)
    : 0

  if (windows.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Layers className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p className="text-lg font-medium">No window trackers</p>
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
            <p className="text-sm text-muted-foreground">Total Windows</p>
            <p className="text-2xl font-bold">{windows.length}</p>
          </div>
          {STATUS_COLUMNS.map(col => (
            <div key={col.key}>
              <p className="text-sm text-muted-foreground">{col.label}</p>
              <p className="text-lg font-semibold">
                {windows.filter(w => w[col.key]).length}
              </p>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Overall Progress</span>
          <Progress value={totalProgress} className="w-32 h-3" />
          <span className="text-sm font-medium">{totalProgress}%</span>
        </div>
      </div>

      {/* Grid */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-12">#</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Treatment</TableHead>
              {STATUS_COLUMNS.map(col => (
                <TableHead key={col.key} className="text-center w-20">
                  <div className="flex flex-col items-center gap-1">
                    <div className={cn('w-3 h-3 rounded-full', col.color)} />
                    <span className="text-xs">{col.label}</span>
                  </div>
                </TableHead>
              ))}
              <TableHead className="text-center w-24">Progress</TableHead>
              <TableHead className="w-12">Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {windows.map((window) => (
              <TableRow key={window.id}>
                <TableCell className="font-medium">{window.row_number}</TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{window.description || '-'}</span>
                    {window.window_number && (
                      <span className="text-xs text-muted-foreground">
                        {window.window_number}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col text-sm">
                    {window.room && <span>{window.room}</span>}
                    {(window.floor || window.elevation) && (
                      <span className="text-muted-foreground">
                        {[window.floor, window.elevation].filter(Boolean).join(' / ')}
                      </span>
                    )}
                    {!window.room && !window.floor && !window.elevation && '-'}
                  </div>
                </TableCell>
                <TableCell>
                  {window.treatment ? (
                    <Badge variant="outline">{window.treatment}</Badge>
                  ) : '-'}
                </TableCell>
                {STATUS_COLUMNS.map(col => {
                  const isChecked = window[col.key]
                  const isPendingThis = pendingIds.has(`${window.id}-${col.key}`)

                  return (
                    <TableCell key={col.key} className="text-center">
                      <div className="flex justify-center">
                        {isPendingThis ? (
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        ) : (
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={() => handleStatusToggle(window, col.key, isChecked)}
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
                    <Progress value={window.pct_complete} className="h-2" />
                    <span className="text-xs text-muted-foreground w-8">
                      {window.pct_complete}%
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <NotesPopover
                    notes={window.notes}
                    onSave={(notes) => handleNotesUpdate(window, notes)}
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
            placeholder="Add notes about this window..."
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
