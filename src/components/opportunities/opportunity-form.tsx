'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Loader2 } from 'lucide-react'
import { Opportunity, Account, Contact, OpportunityStage, CommercialMilestone, ConfidenceTier, LeadTemperature, ExternalDependency } from '@/types/database'
import { Combobox } from '@/components/ui/combobox'

const OPPORTUNITY_STAGES: OpportunityStage[] = [
  'Lead - Cold',
  'Qualified Prospect',
  'ROM',
  'Proposal Sent',
  'Closed Won',
  'Closed Lost',
]

const COMMERCIAL_MILESTONES: CommercialMilestone[] = [
  'Target project identified',
  'Architect / consultant engaged',
  'Spec influence established',
  'Included in drawings / bid set',
  'GC engagement / bid invitation',
  'Bid submitted',
  'Clarifications / VE underway',
  'Award pending (external approval)',
  'Contract executed',
]

const CONFIDENCE_TIERS: ConfidenceTier[] = ['Tier 1', 'Tier 2', 'Tier 3']

const LEAD_TEMPERATURES: LeadTemperature[] = ['Hot', 'Warm', 'Cold']

const EXTERNAL_DEPENDENCIES: ExternalDependency[] = [
  'None',
  'Grant funding',
  'Board approval',
  'Public bid calendar',
  'GC award pending',
  'Other',
]

const LEAD_SOURCES = [
  'Website',
  'Referral',
  'Trade Show',
  'Cold Call',
  'Google',
  'Social Media',
  'Word of Mouth',
  'Architect Referral',
  'Contractor Referral',
  'Other',
]

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
]

const opportunityFormSchema = z.object({
  name: z.string().min(1, 'Opportunity name is required'),
  account_id: z.string().optional(),
  primary_contact_id: z.string().optional(),
  opportunity_type: z.enum(['Residential', 'Commercial']),
  stage_name: z.enum(['Lead - Cold', 'Qualified Prospect', 'ROM', 'Proposal Sent', 'Closed Won', 'Closed Lost']),
  amount: z.number().nullable(),
  close_date: z.string().optional(),
  lead_source: z.string().optional(),
  next_step: z.string().optional(),
  description: z.string().optional(),
  // Address
  street: z.string().optional(),
  city_town: z.string().optional(),
  state: z.string().optional(),
  zip_code: z.string().optional(),
  // Residential fields
  lead_temperature: z.enum(['Hot', 'Warm', 'Cold']).optional().nullable(),
  lead_in_budget_range: z.boolean().optional().nullable(),
  lead_in_services: z.string().optional(),
  referred_by: z.string().optional(),
  // Commercial fields
  commercial_milestone: z.enum([
    'Target project identified',
    'Architect / consultant engaged',
    'Spec influence established',
    'Included in drawings / bid set',
    'GC engagement / bid invitation',
    'Bid submitted',
    'Clarifications / VE underway',
    'Award pending (external approval)',
    'Contract executed',
  ]).optional().nullable(),
  confidence_tier: z.enum(['Tier 1', 'Tier 2', 'Tier 3']).optional().nullable(),
  external_dependency: z.enum(['None', 'Grant funding', 'Board approval', 'Public bid calendar', 'GC award pending', 'Other']).optional().nullable(),
})

type OpportunityFormValues = z.infer<typeof opportunityFormSchema>

interface OpportunityFormProps {
  opportunity?: Opportunity
  accounts?: Account[]
  contacts?: Contact[]
  onSubmit: (data: OpportunityFormValues) => Promise<void>
}

export function OpportunityForm({ opportunity, accounts = [], contacts = [], onSubmit }: OpportunityFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<OpportunityFormValues>({
    resolver: zodResolver(opportunityFormSchema),
    defaultValues: {
      name: opportunity?.name || '',
      account_id: opportunity?.account_id || '',
      primary_contact_id: opportunity?.primary_contact_id || '',
      opportunity_type: opportunity?.opportunity_type || 'Residential',
      stage_name: opportunity?.stage_name || 'Lead - Cold',
      amount: opportunity?.amount || null,
      close_date: opportunity?.close_date || '',
      lead_source: opportunity?.lead_source || '',
      next_step: opportunity?.next_step || '',
      description: opportunity?.description || '',
      street: opportunity?.street || '',
      city_town: opportunity?.city_town || '',
      state: opportunity?.state || '',
      zip_code: opportunity?.zip_code || '',
      lead_temperature: opportunity?.lead_temperature || null,
      lead_in_budget_range: opportunity?.lead_in_budget_range || null,
      lead_in_services: opportunity?.lead_in_services || '',
      referred_by: opportunity?.referred_by || '',
      commercial_milestone: opportunity?.commercial_milestone || null,
      confidence_tier: opportunity?.confidence_tier || null,
      external_dependency: opportunity?.external_dependency || 'None',
    },
  })

  const watchType = form.watch('opportunity_type')
  const watchAccountId = form.watch('account_id')

  // Filter contacts by selected account (cascading filter)
  const filteredContacts = watchAccountId
    ? contacts.filter(c => c.account_id === watchAccountId)
    : contacts

  const handleSubmit = async (values: OpportunityFormValues) => {
    try {
      setIsSubmitting(true)
      await onSubmit(values)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Enter the opportunity's basic details</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Opportunity Name *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g., Johnson Residence - Window Restoration" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="account_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account</FormLabel>
                  <FormControl>
                    <Combobox
                      options={accounts.map(a => ({
                        value: a.id,
                        label: a.name,
                        description: [a.shipping_city, a.shipping_state].filter(Boolean).join(', ') || undefined,
                      }))}
                      value={field.value || ''}
                      onValueChange={(val) => {
                        field.onChange(val)
                        // Reset contact when account changes
                        if (val !== watchAccountId) {
                          form.setValue('primary_contact_id', '')
                        }
                      }}
                      placeholder="Select account..."
                      emptyMessage="No accounts found."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="primary_contact_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Primary Contact</FormLabel>
                  <FormControl>
                    <Combobox
                      options={filteredContacts.map(c => ({
                        value: c.id,
                        label: c.full_name,
                        description: c.email || c.phone || undefined,
                      }))}
                      value={field.value || ''}
                      onValueChange={field.onChange}
                      placeholder="Select contact..."
                      emptyMessage={watchAccountId ? 'No contacts for this account.' : 'No contacts found.'}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="opportunity_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Opportunity Type *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Residential">Residential</SelectItem>
                      <SelectItem value="Commercial">Commercial</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Determines pipeline tracking method
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="stage_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stage *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select stage..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {OPPORTUNITY_STAGES.map((stage) => (
                        <SelectItem key={stage} value={stage}>
                          {stage}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="0.00"
                      {...field}
                      value={field.value ?? ''}
                      onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="close_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Expected Close Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lead_source"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lead Source</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select source..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {LEAD_SOURCES.map((source) => (
                        <SelectItem key={source} value={source}>
                          {source}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="next_step"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Next Step</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="What's the next action?" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Project Address</CardTitle>
            <CardDescription>Location of the restoration project</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="street"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Street Address</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="123 Main Street" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="city_town"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>City</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="state"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>State</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select state..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {US_STATES.map((state) => (
                        <SelectItem key={state} value={state}>
                          {state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="zip_code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ZIP Code</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="12345" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Residential-specific fields */}
        {watchType === 'Residential' && (
          <Card>
            <CardHeader>
              <CardTitle>Residential Pipeline</CardTitle>
              <CardDescription>Track lead qualification for residential opportunities</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="lead_temperature"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lead Temperature</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select temperature..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {LEAD_TEMPERATURES.map((temp) => (
                          <SelectItem key={temp} value={temp}>
                            {temp}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Hot = ready to buy, Warm = interested, Cold = early stage
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lead_in_budget_range"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value ?? false}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>In Budget Range</FormLabel>
                      <FormDescription>
                        Customer's budget aligns with expected project cost
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lead_in_services"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Services Interested In</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g., Window Restoration, Door Repair" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="referred_by"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Referred By</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Name or organization" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        )}

        {/* Commercial-specific fields */}
        {watchType === 'Commercial' && (
          <Card>
            <CardHeader>
              <CardTitle>Commercial Pipeline</CardTitle>
              <CardDescription>Track milestones and confidence for commercial opportunities</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="commercial_milestone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Commercial Milestone</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select milestone..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {COMMERCIAL_MILESTONES.map((milestone) => (
                          <SelectItem key={milestone} value={milestone}>
                            {milestone}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confidence_tier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confidence Tier</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select tier..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CONFIDENCE_TIERS.map((tier) => (
                          <SelectItem key={tier} value={tier}>
                            {tier}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Tier 1 = 75%, Tier 2 = 50%, Tier 3 = 20% confidence
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="external_dependency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>External Dependency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || 'None'}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select dependency..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {EXTERNAL_DEPENDENCIES.map((dep) => (
                          <SelectItem key={dep} value={dep}>
                            {dep}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Factors outside our control affecting the timeline
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
            <CardDescription>Notes and details about the opportunity</CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={4}
                      placeholder="Details about the project scope, customer needs, etc..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {opportunity ? 'Save Changes' : 'Create Opportunity'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
