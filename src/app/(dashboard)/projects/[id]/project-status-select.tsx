'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Clock, PlayCircle, PauseCircle, CheckCircle2, XCircle } from 'lucide-react'
import type { ProjectStatus } from '@/types/database'
import { updateProjectStatusAction } from './actions'

interface ProjectStatusSelectProps {
  projectId: string
  currentStatus: ProjectStatus
}

const STATUS_OPTIONS: { value: ProjectStatus; label: string; icon: typeof Clock }[] = [
  { value: 'Not Started', label: 'Not Started', icon: Clock },
  { value: 'In Progress', label: 'In Progress', icon: PlayCircle },
  { value: 'On Hold', label: 'On Hold', icon: PauseCircle },
  { value: 'Completed', label: 'Completed', icon: CheckCircle2 },
  { value: 'Cancelled', label: 'Cancelled', icon: XCircle },
]

export function ProjectStatusSelect({ projectId, currentStatus }: ProjectStatusSelectProps) {
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useState<ProjectStatus>(currentStatus)
  const router = useRouter()

  const handleStatusChange = (newStatus: ProjectStatus) => {
    if (newStatus === status) return

    setStatus(newStatus)
    startTransition(async () => {
      const result = await updateProjectStatusAction(projectId, newStatus)
      if (result) {
        router.refresh()
      } else {
        // Revert on failure
        setStatus(currentStatus)
      }
    })
  }

  const currentOption = STATUS_OPTIONS.find(opt => opt.value === status)
  const StatusIcon = currentOption?.icon || Clock

  return (
    <Select value={status} onValueChange={handleStatusChange} disabled={isPending}>
      <SelectTrigger className="w-[180px]">
        <SelectValue>
          <div className="flex items-center gap-2">
            <StatusIcon className="h-4 w-4" />
            {status}
          </div>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {STATUS_OPTIONS.map((option) => {
          const Icon = option.icon
          return (
            <SelectItem key={option.value} value={option.value}>
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {option.label}
              </div>
            </SelectItem>
          )
        })}
      </SelectContent>
    </Select>
  )
}
