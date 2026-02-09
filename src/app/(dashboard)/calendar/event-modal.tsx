'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { CalendarEvent, CalendarEventType } from '@/types/database'
import { EVENT_TYPES, CreateCalendarEventData } from '@/lib/data/calendar-constants'
import { Loader2, Trash2 } from 'lucide-react'

interface EventModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  event?: CalendarEvent | null
  defaultDate?: Date
  onSave: (data: CreateCalendarEventData) => Promise<void>
  onDelete?: (id: string) => Promise<void>
}

export function EventModal({
  open,
  onOpenChange,
  event,
  defaultDate,
  onSave,
  onDelete,
}: EventModalProps) {
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [formData, setFormData] = useState<CreateCalendarEventData>({
    title: '',
    description: '',
    start_time: '',
    end_time: '',
    all_day: false,
    event_type: null,
    location: '',
    opportunity_id: null,
    project_id: null,
    attendees: [],
  })

  // Initialize form data when modal opens
  useEffect(() => {
    if (open) {
      if (event) {
        // Edit mode - populate from existing event
        setFormData({
          title: event.title,
          description: event.description || '',
          start_time: formatDateTimeLocal(event.start_time),
          end_time: formatDateTimeLocal(event.end_time),
          all_day: event.all_day,
          event_type: event.event_type,
          location: event.location || '',
          opportunity_id: event.opportunity_id,
          project_id: event.project_id,
          attendees: event.attendees || [],
        })
      } else {
        // Create mode - set defaults
        const startDate = defaultDate || new Date()
        const endDate = new Date(startDate)
        endDate.setHours(endDate.getHours() + 1)

        setFormData({
          title: '',
          description: '',
          start_time: formatDateTimeLocal(startDate.toISOString()),
          end_time: formatDateTimeLocal(endDate.toISOString()),
          all_day: false,
          event_type: null,
          location: '',
          opportunity_id: null,
          project_id: null,
          attendees: [],
        })
      }
    }
  }, [open, event, defaultDate])

  const formatDateTimeLocal = (dateString: string) => {
    const date = new Date(dateString)
    // Format for datetime-local input: YYYY-MM-DDTHH:mm
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day}T${hours}:${minutes}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Convert local datetime to ISO string
      const startTime = new Date(formData.start_time).toISOString()
      const endTime = new Date(formData.end_time).toISOString()

      await onSave({
        ...formData,
        start_time: startTime,
        end_time: endTime,
      })
      onOpenChange(false)
    } catch (error) {
      console.error('Error saving event:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!event || !onDelete) return

    const confirmed = window.confirm('Are you sure you want to delete this event?')
    if (!confirmed) return

    setDeleting(true)
    try {
      await onDelete(event.id)
      onOpenChange(false)
    } catch (error) {
      console.error('Error deleting event:', error)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{event ? 'Edit Event' : 'New Event'}</DialogTitle>
          <DialogDescription>
            {event
              ? 'Update the event details below.'
              : 'Fill in the details to create a new calendar event.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="Event title"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="event_type">Event Type</Label>
            <Select
              value={formData.event_type || 'none'}
              onValueChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  event_type: value === 'none' ? null : (value as CalendarEventType),
                }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {EVENT_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="all_day">All Day Event</Label>
            <Switch
              id="all_day"
              checked={formData.all_day}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({ ...prev, all_day: checked }))
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start_time">
                {formData.all_day ? 'Start Date *' : 'Start Time *'}
              </Label>
              <Input
                id="start_time"
                type={formData.all_day ? 'date' : 'datetime-local'}
                value={
                  formData.all_day
                    ? formData.start_time.split('T')[0]
                    : formData.start_time
                }
                onChange={(e) => {
                  const value = formData.all_day
                    ? `${e.target.value}T00:00`
                    : e.target.value
                  setFormData((prev) => ({ ...prev, start_time: value }))
                }}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end_time">
                {formData.all_day ? 'End Date *' : 'End Time *'}
              </Label>
              <Input
                id="end_time"
                type={formData.all_day ? 'date' : 'datetime-local'}
                value={
                  formData.all_day
                    ? formData.end_time.split('T')[0]
                    : formData.end_time
                }
                onChange={(e) => {
                  const value = formData.all_day
                    ? `${e.target.value}T23:59`
                    : e.target.value
                  setFormData((prev) => ({ ...prev, end_time: value }))
                }}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={formData.location || ''}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, location: e.target.value }))
              }
              placeholder="Event location"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Event description"
              rows={3}
            />
          </div>

          <DialogFooter className="flex justify-between gap-2">
            {event && onDelete && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={deleting || loading}
              >
                {deleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                <span className="ml-2">Delete</span>
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading || deleting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading || deleting}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {event ? 'Update' : 'Create'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
