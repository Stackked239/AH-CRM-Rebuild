import { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Plus, FileSpreadsheet, ExternalLink } from 'lucide-react'
import { getBidSheets } from '@/lib/data/bid-sheets'
import { formatCurrency } from '@/lib/calculations/sales-summary'

export const metadata: Metadata = {
  title: 'Bid Sheets | AH CRM',
  description: 'Manage bid sheets and estimates',
}

const statusColors: Record<string, string> = {
  draft: 'bg-gray-500',
  sent: 'bg-blue-500',
  approved: 'bg-green-500',
  rejected: 'bg-red-500',
  expired: 'bg-yellow-500',
}

export default async function BidSheetsPage() {
  const bidSheets = await getBidSheets()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bid Sheets</h1>
          <p className="text-muted-foreground">
            Create and manage estimates and proposals
          </p>
        </div>
        <Button asChild>
          <Link href="/bid-sheets/new">
            <Plus className="mr-2 h-4 w-4" />
            New Bid Sheet
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            All Bid Sheets ({bidSheets.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {bidSheets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileSpreadsheet className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No bid sheets yet.</p>
              <p className="text-sm">Create your first bid sheet to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Version</TableHead>
                  <TableHead>Opportunity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Approved</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bidSheets.map((bidSheet) => (
                  <TableRow key={bidSheet.id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/bid-sheets/${bidSheet.id}`}
                        className="hover:underline"
                      >
                        v{bidSheet.version}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {bidSheet.opportunity?.name || bidSheet.opportunity_id.slice(0, 8)}
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[bidSheet.status]}>
                        {bidSheet.status.charAt(0).toUpperCase() + bidSheet.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(bidSheet.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {bidSheet.approved_at ? (
                        <span className="text-green-600">
                          {new Date(bidSheet.approved_at).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/bid-sheets/${bidSheet.id}`}>Edit</Link>
                        </Button>
                        {bidSheet.public_url && (
                          <Button variant="ghost" size="sm" asChild>
                            <a
                              href={bidSheet.public_url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
