'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Calendar } from 'lucide-react'

export interface DateRange {
  startDate: string
  endDate: string
}

interface DateRangePickerProps {
  value: DateRange
  onChange: (range: DateRange) => void
}

type PresetOption = 'custom' | 'today' | 'yesterday' | 'last7days' | 'last30days' | 'thisMonth' | 'lastMonth' | 'thisQuarter' | 'thisYear'

export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const [preset, setPreset] = useState<PresetOption>('last30days')

  const handlePresetChange = (newPreset: PresetOption) => {
    setPreset(newPreset)

    const today = new Date()
    const formatDate = (date: Date) => date.toISOString().split('T')[0]

    switch (newPreset) {
      case 'today': {
        const dateStr = formatDate(today)
        onChange({ startDate: dateStr, endDate: dateStr })
        break
      }
      case 'yesterday': {
        const yesterday = new Date(today)
        yesterday.setDate(yesterday.getDate() - 1)
        const dateStr = formatDate(yesterday)
        onChange({ startDate: dateStr, endDate: dateStr })
        break
      }
      case 'last7days': {
        const start = new Date(today)
        start.setDate(start.getDate() - 7)
        onChange({ startDate: formatDate(start), endDate: formatDate(today) })
        break
      }
      case 'last30days': {
        const start = new Date(today)
        start.setDate(start.getDate() - 30)
        onChange({ startDate: formatDate(start), endDate: formatDate(today) })
        break
      }
      case 'thisMonth': {
        const start = new Date(today.getFullYear(), today.getMonth(), 1)
        onChange({ startDate: formatDate(start), endDate: formatDate(today) })
        break
      }
      case 'lastMonth': {
        const start = new Date(today.getFullYear(), today.getMonth() - 1, 1)
        const end = new Date(today.getFullYear(), today.getMonth(), 0)
        onChange({ startDate: formatDate(start), endDate: formatDate(end) })
        break
      }
      case 'thisQuarter': {
        const quarter = Math.floor(today.getMonth() / 3)
        const start = new Date(today.getFullYear(), quarter * 3, 1)
        onChange({ startDate: formatDate(start), endDate: formatDate(today) })
        break
      }
      case 'thisYear': {
        const start = new Date(today.getFullYear(), 0, 1)
        onChange({ startDate: formatDate(start), endDate: formatDate(today) })
        break
      }
      case 'custom':
        // Keep current values
        break
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="space-y-1.5">
        <Label htmlFor="preset">Date Range</Label>
        <Select value={preset} onValueChange={(v) => handlePresetChange(v as PresetOption)}>
          <SelectTrigger id="preset" className="w-[180px]">
            <Calendar className="mr-2 h-4 w-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="yesterday">Yesterday</SelectItem>
            <SelectItem value="last7days">Last 7 Days</SelectItem>
            <SelectItem value="last30days">Last 30 Days</SelectItem>
            <SelectItem value="thisMonth">This Month</SelectItem>
            <SelectItem value="lastMonth">Last Month</SelectItem>
            <SelectItem value="thisQuarter">This Quarter</SelectItem>
            <SelectItem value="thisYear">This Year</SelectItem>
            <SelectItem value="custom">Custom Range</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {preset === 'custom' && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              id="startDate"
              type="date"
              value={value.startDate}
              onChange={(e) => onChange({ ...value, startDate: e.target.value })}
              className="w-[160px]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="endDate">End Date</Label>
            <Input
              id="endDate"
              type="date"
              value={value.endDate}
              onChange={(e) => onChange({ ...value, endDate: e.target.value })}
              className="w-[160px]"
            />
          </div>
        </>
      )}
    </div>
  )
}

export function getDefaultDateRange(): DateRange {
  const today = new Date()
  const start = new Date(today)
  start.setDate(start.getDate() - 30)

  return {
    startDate: start.toISOString().split('T')[0],
    endDate: today.toISOString().split('T')[0],
  }
}
