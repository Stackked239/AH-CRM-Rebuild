import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Check, MessageSquare } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Project Proposal | Austin Historical',
  description: 'Review and approve your restoration proposal',
}

// This is a public page - no authentication required
// In production, this would fetch the bid sheet by public_token

interface ProposalPageProps {
  params: Promise<{ token: string }>
}

export default async function ProposalPage({ params }: ProposalPageProps) {
  const { token } = await params

  // Placeholder data - will be fetched from Supabase in production
  const proposal = {
    projectName: 'Johnson Residence - Window Restoration',
    address: '123 Historic Ave, Orlando, FL 32801',
    date: 'February 5, 2026',
    tier: 'Heritage',
    contact: 'John Johnson',
    lineItems: [
      { name: 'Window Restoration', amount: 18500 },
      { name: 'Lead Safety', amount: 1200 },
      { name: 'Glass Bedding', amount: 2400 },
      { name: 'Mechanicals', amount: 1800 },
      { name: 'Painting', amount: 3200 },
      { name: 'Weatherstripping', amount: 1100 },
      { name: 'Hardware', amount: 2800 },
      { name: 'Austin Care+ (1 Year)', amount: 450 },
      { name: 'Screens & Storms', amount: 4200 },
      { name: 'Trim & Casing', amount: 2100 },
    ],
    total: 37750,
    status: 'sent', // sent, approved, changes_requested
  }

  if (!token) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground text-xl font-bold">
              AH
            </div>
            <div>
              <h1 className="text-xl font-semibold">Austin Historical</h1>
              <p className="text-sm text-muted-foreground">
                Historical Window & Door Restoration
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl">{proposal.projectName}</CardTitle>
                <CardDescription className="mt-2">
                  {proposal.address}
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-base">
                {proposal.tier} Tier
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-4">
              <span>Prepared for: {proposal.contact}</span>
              <span>|</span>
              <span>Date: {proposal.date}</span>
            </div>
          </CardHeader>
        </Card>

        {/* Line Items */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Proposal Summary</CardTitle>
            <CardDescription>
              Detailed breakdown of restoration services
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {proposal.lineItems.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <span>{item.name}</span>
                  <span className="font-medium">
                    ${item.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
            <Separator className="my-4" />
            <div className="flex items-center justify-between text-lg font-bold">
              <span>Total Investment</span>
              <span className="text-2xl text-primary">
                ${proposal.total.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        {proposal.status === 'sent' && (
          <Card>
            <CardHeader>
              <CardTitle>Ready to Proceed?</CardTitle>
              <CardDescription>
                Approve this proposal to begin your restoration project, or request changes if needed.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="flex-1 gap-2">
                  <Check className="h-5 w-5" />
                  Approve Proposal
                </Button>
                <Button size="lg" variant="outline" className="flex-1 gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Request Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {proposal.status === 'approved' && (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 text-green-800">
                <Check className="h-6 w-6" />
                <div>
                  <p className="font-semibold">Proposal Approved</p>
                  <p className="text-sm text-green-700">
                    Thank you! Our team will be in touch shortly to schedule your project.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p className="mb-2">Questions? Contact us at:</p>
          <p>
            <strong>Phone:</strong> (407) 555-0123 |{' '}
            <strong>Email:</strong> info@austinhistorical.com
          </p>
          <p className="mt-4">
            2113 S Division Ave, Orlando, FL 32805
          </p>
        </div>
      </main>
    </div>
  )
}
