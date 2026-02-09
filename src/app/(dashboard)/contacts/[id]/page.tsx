import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft,
  Building2,
  Calendar,
  Edit,
  Mail,
  Phone,
  Smartphone,
  Trash2,
  User,
} from 'lucide-react'
import { getContact } from '@/lib/data/contacts'
import { getOpportunities } from '@/lib/data/opportunities'
import { formatDate, formatDateTime, formatCurrency } from '@/lib/utils'

interface ContactDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: ContactDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const contact = await getContact(id)

  return {
    title: contact ? `${contact.full_name} | AH CRM` : 'Contact Not Found',
    description: contact ? `Contact details for ${contact.full_name}` : 'Contact not found',
  }
}

export default async function ContactDetailPage({ params }: ContactDetailPageProps) {
  const { id } = await params
  const contact = await getContact(id)

  if (!contact) {
    notFound()
  }

  // Fetch opportunities where this contact is the primary contact
  const allOpportunities = await getOpportunities()
  const relatedOpportunities = allOpportunities.filter(o => o.primary_contact_id === id)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/contacts">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">{contact.full_name}</h1>
              {contact.lead_source && (
                <Badge variant="secondary">{contact.lead_source}</Badge>
              )}
            </div>
            {contact.position_title && (
              <p className="text-muted-foreground">{contact.position_title}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href={`/contacts/${contact.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
          <Button variant="outline" className="text-destructive hover:text-destructive">
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Contact Information */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>Details and contact methods</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Contact Methods */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                {contact.email ? (
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-center gap-2 text-primary hover:underline"
                  >
                    <Mail className="h-4 w-4" />
                    {contact.email}
                  </a>
                ) : (
                  <p className="text-muted-foreground">-</p>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Phone</p>
                {contact.phone ? (
                  <a
                    href={`tel:${contact.phone}`}
                    className="flex items-center gap-2 text-primary hover:underline"
                  >
                    <Phone className="h-4 w-4" />
                    {contact.phone}
                  </a>
                ) : (
                  <p className="text-muted-foreground">-</p>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Mobile</p>
                {contact.mobile_phone ? (
                  <a
                    href={`tel:${contact.mobile_phone}`}
                    className="flex items-center gap-2 text-primary hover:underline"
                  >
                    <Smartphone className="h-4 w-4" />
                    {contact.mobile_phone}
                  </a>
                ) : (
                  <p className="text-muted-foreground">-</p>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Preferred Contact</p>
                <p>{contact.preferred_contact_method || '-'}</p>
              </div>
            </div>

            <Separator />

            {/* Professional Info */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Title</p>
                <p>{contact.title || contact.position_title || '-'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Department</p>
                <p>{contact.department || '-'}</p>
              </div>
            </div>

            <Separator />

            {/* Description */}
            {contact.description && (
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                <p className="whitespace-pre-wrap">{contact.description}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Account */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Account
              </CardTitle>
            </CardHeader>
            <CardContent>
              {contact.account ? (
                <Link
                  href={`/accounts/${contact.account.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {contact.account.name}
                </Link>
              ) : (
                <p className="text-muted-foreground">No account linked</p>
              )}
            </CardContent>
          </Card>

          {/* Activity Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">First Call</span>
                <span>{contact.first_call_datetime ? formatDateTime(contact.first_call_datetime) : '-'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">First Email</span>
                <span>{contact.first_email_datetime ? formatDateTime(contact.first_email_datetime) : '-'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Last Activity</span>
                <span>{contact.last_activity_date ? formatDate(contact.last_activity_date) : 'Never'}</span>
              </div>
            </CardContent>
          </Card>

          {/* Record Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Record Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Created</span>
                <span>{formatDateTime(contact.created_at)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Updated</span>
                <span>{formatDateTime(contact.updated_at)}</span>
              </div>
              {contact.last_viewed_at && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Last Viewed</span>
                  <span>{formatDateTime(contact.last_viewed_at)}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Related Records Section */}
      <Card>
        <CardHeader>
          <CardTitle>Related Opportunities</CardTitle>
          <CardDescription>Opportunities where this contact is the primary contact</CardDescription>
        </CardHeader>
        <CardContent>
          {relatedOpportunities.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-2 font-medium text-muted-foreground">Opportunity</th>
                    <th className="pb-2 font-medium text-muted-foreground">Stage</th>
                    <th className="pb-2 font-medium text-muted-foreground">Amount</th>
                    <th className="pb-2 font-medium text-muted-foreground">Close Date</th>
                  </tr>
                </thead>
                <tbody>
                  {relatedOpportunities.map((opp) => (
                    <tr key={opp.id} className="border-b last:border-0">
                      <td className="py-3">
                        <Link
                          href={`/opportunities/${opp.id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {opp.name}
                        </Link>
                      </td>
                      <td className="py-3">
                        <Badge variant="secondary">{opp.stage_name}</Badge>
                      </td>
                      <td className="py-3 text-muted-foreground">{formatCurrency(opp.amount)}</td>
                      <td className="py-3 text-muted-foreground">{opp.close_date ? formatDate(opp.close_date) : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No opportunities linked to this contact.</p>
          )}
        </CardContent>
      </Card>

      {/* Activity Timeline Section */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Timeline</CardTitle>
          <CardDescription>Recent activities with this contact</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Activity timeline will be displayed here when the Activity module is built.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
