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
  Globe,
  MapPin,
  Phone,
  Trash2,
  Users,
  DollarSign,
} from 'lucide-react'
import { getAccount } from '@/lib/data/accounts'
import { formatDate, formatDateTime, formatCurrency } from '@/lib/utils'

interface AccountDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: AccountDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const account = await getAccount(id)

  return {
    title: account ? `${account.name} | AH CRM` : 'Account Not Found',
    description: account ? `Account details for ${account.name}` : 'Account not found',
  }
}

export default async function AccountDetailPage({ params }: AccountDetailPageProps) {
  const { id } = await params
  const account = await getAccount(id)

  if (!account) {
    notFound()
  }

  const address = [
    account.shipping_street,
    account.shipping_city,
    account.shipping_state,
    account.shipping_postal_code,
  ].filter(Boolean).join(', ')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/accounts">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">{account.name}</h1>
              {account.type && (
                <Badge variant={account.type === 'Commercial' ? 'default' : 'secondary'}>
                  {account.type}
                </Badge>
              )}
            </div>
            {address && (
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                <MapPin className="h-4 w-4" />
                {address}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href={`/accounts/${account.id}/edit`}>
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
        {/* Account Information */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Property and business details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Contact Info */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Phone</p>
                {account.phone ? (
                  <a
                    href={`tel:${account.phone}`}
                    className="flex items-center gap-2 text-primary hover:underline"
                  >
                    <Phone className="h-4 w-4" />
                    {account.phone}
                  </a>
                ) : (
                  <p className="text-muted-foreground">-</p>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Website</p>
                {account.website ? (
                  <a
                    href={account.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-primary hover:underline"
                  >
                    <Globe className="h-4 w-4" />
                    {account.website.replace(/^https?:\/\//, '')}
                  </a>
                ) : (
                  <p className="text-muted-foreground">-</p>
                )}
              </div>
            </div>

            <Separator />

            {/* Address */}
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Address</p>
              {address ? (
                <div className="space-y-1">
                  {account.shipping_street && <p>{account.shipping_street}</p>}
                  <p>
                    {[
                      account.shipping_city,
                      account.shipping_state,
                      account.shipping_postal_code,
                    ].filter(Boolean).join(', ')}
                  </p>
                  {account.shipping_country && account.shipping_country !== 'USA' && (
                    <p>{account.shipping_country}</p>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground">No address provided</p>
              )}
            </div>

            {/* Business Info (for Commercial) */}
            {account.type === 'Commercial' && (
              <>
                <Separator />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Industry</p>
                    <p>{account.industry || '-'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">Employees</p>
                    <p>{account.number_of_employees || '-'}</p>
                  </div>
                </div>
              </>
            )}

            {/* Description */}
            {account.description && (
              <>
                <Separator />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Notes</p>
                  <p className="whitespace-pre-wrap">{account.description}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Contacts
                </span>
                <span className="font-medium">{account.contacts?.length || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Opportunities
                </span>
                <span className="font-medium">{account.opportunities?.length || 0}</span>
              </div>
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
                <span className="text-muted-foreground">Last Activity</span>
                <span>{account.last_activity_date ? formatDate(account.last_activity_date) : 'Never'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Created</span>
                <span>{formatDate(account.created_at)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Updated</span>
                <span>{formatDateTime(account.updated_at)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Related Contacts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Contacts</CardTitle>
            <CardDescription>People associated with this account</CardDescription>
          </div>
          <Button asChild size="sm">
            <Link href={`/contacts/new?account_id=${account.id}`}>
              Add Contact
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {account.contacts && account.contacts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-2 font-medium text-muted-foreground">Name</th>
                    <th className="pb-2 font-medium text-muted-foreground">Email</th>
                    <th className="pb-2 font-medium text-muted-foreground">Phone</th>
                    <th className="pb-2 font-medium text-muted-foreground">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {account.contacts.map((contact) => (
                    <tr key={contact.id} className="border-b last:border-0">
                      <td className="py-3">
                        <Link
                          href={`/contacts/${contact.id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {contact.full_name}
                        </Link>
                      </td>
                      <td className="py-3 text-muted-foreground">{contact.email || '-'}</td>
                      <td className="py-3 text-muted-foreground">{contact.phone || '-'}</td>
                      <td className="py-3 text-muted-foreground">{contact.position_title || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No contacts linked to this account.</p>
          )}
        </CardContent>
      </Card>

      {/* Related Opportunities */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Opportunities</CardTitle>
            <CardDescription>Sales opportunities for this account</CardDescription>
          </div>
          <Button asChild size="sm">
            <Link href={`/opportunities/new?account_id=${account.id}`}>
              Add Opportunity
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {account.opportunities && account.opportunities.length > 0 ? (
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
                  {account.opportunities.map((opp) => (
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
            <p className="text-muted-foreground text-sm">No opportunities linked to this account.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
