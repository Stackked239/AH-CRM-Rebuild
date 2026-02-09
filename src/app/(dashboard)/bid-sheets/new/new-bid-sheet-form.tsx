'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileSpreadsheet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Opportunity } from '@/types/database'
import { createBidSheetAction } from './actions'

interface NewBidSheetFormProps {
  opportunities: Opportunity[]
}

export function NewBidSheetForm({ opportunities }: NewBidSheetFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string>('')
  const [version, setVersion] = useState('1.0')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!selectedOpportunityId) {
      setError('Please select an opportunity')
      return
    }

    setIsSubmitting(true)
    try {
      const bidSheet = await createBidSheetAction(selectedOpportunityId)

      if (bidSheet) {
        router.push(`/bid-sheets/${bidSheet.id}`)
      } else {
        setError('Failed to create bid sheet')
      }
    } catch (err) {
      setError('An error occurred while creating the bid sheet')
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Filter to only show opportunities in open stages (not won/lost)
  const openOpportunities = opportunities.filter(
    (opp) => ['Lead - Cold', 'Qualified Prospect', 'ROM', 'Proposal Sent'].includes(opp.stage_name)
  )

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5" />
          Bid Sheet Details
        </CardTitle>
        <CardDescription>
          Select an opportunity and set the version number for this bid sheet.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">{error}</div>
          )}

          <div className="space-y-2">
            <Label htmlFor="opportunity">Opportunity *</Label>
            <Select
              value={selectedOpportunityId}
              onValueChange={setSelectedOpportunityId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an opportunity" />
              </SelectTrigger>
              <SelectContent>
                {openOpportunities.length === 0 ? (
                  <SelectItem value="_none" disabled>
                    No open opportunities found
                  </SelectItem>
                ) : (
                  openOpportunities.map((opp) => (
                    <SelectItem key={opp.id} value={opp.id}>
                      {opp.name} ({opp.account?.name || 'No account'})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Only open or qualified opportunities are shown.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="version">Version</Label>
            <Input
              id="version"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="1.0"
            />
            <p className="text-xs text-muted-foreground">
              Use semantic versioning (e.g., 1.0, 1.1, 2.0)
            </p>
          </div>

          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !selectedOpportunityId}>
              {isSubmitting ? 'Creating...' : 'Create Bid Sheet'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
