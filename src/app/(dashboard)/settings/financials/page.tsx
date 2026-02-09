import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  getFinancialDefaults,
  FINANCIAL_CATEGORIES,
  FINANCIAL_FIELD_LABELS,
} from '@/lib/data/financial-defaults'
import { FinancialsForm } from './financials-form'

export const metadata: Metadata = {
  title: 'Financial Rates | Settings | AH CRM',
  description: 'Default rates for bid sheet calculations',
}

export default async function FinancialsSettingsPage() {
  const defaults = await getFinancialDefaults()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/settings">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Financial Rates</h1>
            <p className="text-muted-foreground">
              Default rates for bid sheet calculations
            </p>
          </div>
        </div>
      </div>

      <FinancialsForm
        defaults={defaults}
        categories={FINANCIAL_CATEGORIES}
        fieldLabels={FINANCIAL_FIELD_LABELS}
      />
    </div>
  )
}
