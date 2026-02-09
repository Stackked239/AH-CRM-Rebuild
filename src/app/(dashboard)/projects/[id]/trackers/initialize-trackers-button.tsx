'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { RefreshCw, Loader2 } from 'lucide-react'
import { initializeTrackersAction } from './actions'
import { useRouter } from 'next/navigation'

interface InitializeTrackersButtonProps {
  projectId: string
  bidSheetId: string
}

export function InitializeTrackersButton({ projectId, bidSheetId }: InitializeTrackersButtonProps) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleInitialize = () => {
    startTransition(async () => {
      const result = await initializeTrackersAction(projectId, bidSheetId)
      if (result.success) {
        setOpen(false)
        router.refresh()
      } else {
        // Could add toast notification here
        console.error(result.message)
      }
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button>
          <RefreshCw className="mr-2 h-4 w-4" />
          Initialize Trackers
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Initialize Trackers from Bid Sheet?</AlertDialogTitle>
          <AlertDialogDescription>
            This will create tracking rows for all windows, doors, and shutters from the linked bid sheet.
            Each line item will get its own tracker row with status checkboxes.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <Button onClick={handleInitialize} disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Initializing...
              </>
            ) : (
              'Initialize'
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
