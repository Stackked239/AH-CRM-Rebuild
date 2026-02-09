import { notFound } from 'next/navigation'
import { getProposalByToken, getSelectedTierFromNotes } from '@/lib/data/proposals'
import { formatCurrency, type SalesSummaryLineItem } from '@/lib/calculations/sales-summary'
import { ProposalClient } from './proposal-client'

interface ProposalPageProps {
  params: Promise<{ token: string }>
}

export default async function ProposalPage({ params }: ProposalPageProps) {
  const { token } = await params

  if (!token) {
    notFound()
  }

  const proposal = await getProposalByToken(token)

  if (!proposal) {
    notFound()
  }

  const { bidSheet, calculatedSummary, opportunityName, opportunityAddress, windows } = proposal

  // Determine if steel tier should be shown (only if there are steel windows)
  const hasSteel = windows.some(w => w.treatment === 'Steel') || calculatedSummary.grandTotal.steel > 0

  // Get the selected tier if approved
  const selectedTier = bidSheet.status === 'approved'
    ? getSelectedTierFromNotes(bidSheet.change_request_notes)
    : null

  // Format the date
  const proposalDate = new Date(bidSheet.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <>
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-amber-700 text-white text-2xl font-bold tracking-tight">
              AH
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">Austin Historical</h1>
              <p className="text-sm text-slate-600">
                Historical Window & Door Restoration
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Project Header Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{opportunityName}</h2>
              <p className="text-slate-600 mt-1">{opportunityAddress}</p>
              <div className="flex items-center gap-4 text-sm text-slate-500 mt-3">
                <span>Prepared: {proposalDate}</span>
                <span className="text-slate-300">|</span>
                <span>Version {bidSheet.version}</span>
              </div>
            </div>
            <StatusBadge status={bidSheet.status} selectedTier={selectedTier} />
          </div>
        </div>

        {/* Tier Comparison Cards */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Select Your Restoration Tier</h3>
          <p className="text-slate-600 mb-6">
            Choose the level of restoration that best fits your needs and budget. Each tier represents a different level of craftsmanship and finish quality.
          </p>

          <div className={`grid gap-4 ${hasSteel ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}>
            <TierCard
              tier="Prestige"
              description="Museum-quality restoration with the finest materials and techniques"
              total={calculatedSummary.grandTotal.prestige}
              features={[
                'Premium hand-selected materials',
                'Master craftsman attention',
                'Extended warranty coverage',
                'White-glove finish inspection',
              ]}
              recommended={true}
            />
            <TierCard
              tier="Heritage"
              description="Balanced restoration preserving historical authenticity"
              total={calculatedSummary.grandTotal.heritage}
              features={[
                'Quality restoration materials',
                'Skilled craftsman work',
                'Standard warranty coverage',
                'Full quality inspection',
              ]}
            />
            <TierCard
              tier="Standard"
              description="Essential restoration for functional improvements"
              total={calculatedSummary.grandTotal.standard}
              features={[
                'Standard restoration materials',
                'Professional workmanship',
                'Basic warranty coverage',
                'Final inspection included',
              ]}
            />
            {hasSteel && (
              <TierCard
                tier="Steel"
                description="Specialized steel window restoration"
                total={calculatedSummary.grandTotal.steel}
                features={[
                  'Steel-specific techniques',
                  'Rust treatment & prevention',
                  'Glass replacement options',
                  'Thermal break improvements',
                ]}
              />
            )}
          </div>
        </div>

        {/* Line Items Breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm mb-8">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">Detailed Breakdown</h3>
            <p className="text-sm text-slate-600 mt-1">
              Itemized pricing across all tiers
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-6 py-3 text-sm font-semibold text-slate-700">Item</th>
                  <th className="text-right px-4 py-3 text-sm font-semibold text-slate-700">Prestige</th>
                  <th className="text-right px-4 py-3 text-sm font-semibold text-slate-700">Heritage</th>
                  <th className="text-right px-4 py-3 text-sm font-semibold text-slate-700">Standard</th>
                  {hasSteel && (
                    <th className="text-right px-4 py-3 text-sm font-semibold text-slate-700">Steel</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {calculatedSummary.lineItems.map((item, index) => (
                  <LineItemRow key={index} item={item} hasSteel={hasSteel} />
                ))}
                {/* Subtotal */}
                <tr className="bg-slate-50 border-t border-slate-200">
                  <td className="px-6 py-3 text-sm font-semibold text-slate-700">Subtotal</td>
                  <td className="px-4 py-3 text-sm font-semibold text-slate-700 text-right">
                    {formatCurrency(calculatedSummary.totals.prestige)}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-slate-700 text-right">
                    {formatCurrency(calculatedSummary.totals.heritage)}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-slate-700 text-right">
                    {formatCurrency(calculatedSummary.totals.standard)}
                  </td>
                  {hasSteel && (
                    <td className="px-4 py-3 text-sm font-semibold text-slate-700 text-right">
                      {formatCurrency(calculatedSummary.totals.steel)}
                    </td>
                  )}
                </tr>
                {/* Bond if applicable */}
                {calculatedSummary.bond && (
                  <tr className="border-t border-slate-100">
                    <td className="px-6 py-3 text-sm text-slate-600">Performance Bond</td>
                    <td className="px-4 py-3 text-sm text-slate-900 text-right">
                      {formatCurrency(calculatedSummary.bond.prestige)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900 text-right">
                      {formatCurrency(calculatedSummary.bond.heritage)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900 text-right">
                      {formatCurrency(calculatedSummary.bond.standard)}
                    </td>
                    {hasSteel && (
                      <td className="px-4 py-3 text-sm text-slate-900 text-right">
                        {formatCurrency(calculatedSummary.bond.steel)}
                      </td>
                    )}
                  </tr>
                )}
                {/* Travel if applicable */}
                {calculatedSummary.travel && calculatedSummary.travel > 0 && (
                  <tr className="border-t border-slate-100">
                    <td className="px-6 py-3 text-sm text-slate-600">Travel & Mobilization</td>
                    <td className="px-4 py-3 text-sm text-slate-900 text-right">
                      {formatCurrency(calculatedSummary.travel)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900 text-right">
                      {formatCurrency(calculatedSummary.travel)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900 text-right">
                      {formatCurrency(calculatedSummary.travel)}
                    </td>
                    {hasSteel && (
                      <td className="px-4 py-3 text-sm text-slate-900 text-right">
                        {calculatedSummary.grandTotal.steel > 0 ? formatCurrency(calculatedSummary.travel) : '-'}
                      </td>
                    )}
                  </tr>
                )}
                {/* Grand Total */}
                <tr className="bg-amber-50 border-t-2 border-amber-200">
                  <td className="px-6 py-4 text-base font-bold text-slate-900">Total Investment</td>
                  <td className="px-4 py-4 text-base font-bold text-amber-700 text-right">
                    {formatCurrency(calculatedSummary.grandTotal.prestige)}
                  </td>
                  <td className="px-4 py-4 text-base font-bold text-amber-700 text-right">
                    {formatCurrency(calculatedSummary.grandTotal.heritage)}
                  </td>
                  <td className="px-4 py-4 text-base font-bold text-amber-700 text-right">
                    {formatCurrency(calculatedSummary.grandTotal.standard)}
                  </td>
                  {hasSteel && (
                    <td className="px-4 py-4 text-base font-bold text-amber-700 text-right">
                      {calculatedSummary.grandTotal.steel > 0
                        ? formatCurrency(calculatedSummary.grandTotal.steel)
                        : '-'}
                    </td>
                  )}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Section */}
        <ProposalClient
          token={token}
          status={bidSheet.status}
          hasSteel={hasSteel}
          approvedByName={bidSheet.approved_by_name}
          selectedTier={selectedTier}
          changeRequestNotes={
            bidSheet.status === 'changes_requested'
              ? bidSheet.change_request_notes
              : null
          }
        />

        {/* Footer */}
        <footer className="mt-12 text-center text-sm text-slate-500 pb-8">
          <p className="mb-2">Questions about your proposal? Contact us:</p>
          <p className="font-medium text-slate-700">
            Phone: (407) 555-0123 | Email: info@austinhistorical.com
          </p>
          <p className="mt-4 text-slate-400">
            2113 S Division Ave, Orlando, FL 32805
          </p>
          <p className="mt-2 text-xs text-slate-400">
            This proposal is valid for 30 days from the date issued.
          </p>
        </footer>
      </main>
    </>
  )
}

// Status Badge Component
function StatusBadge({
  status,
  selectedTier,
}: {
  status: string
  selectedTier: string | null
}) {
  if (status === 'approved') {
    return (
      <div className="flex flex-col items-end gap-1">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Approved
        </span>
        {selectedTier && (
          <span className="text-sm text-slate-500">{selectedTier} Tier Selected</span>
        )}
      </div>
    )
  }

  if (status === 'changes_requested') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-amber-100 text-amber-800">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
        Changes Requested
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
        <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
      </svg>
      Awaiting Response
    </span>
  )
}

// Tier Card Component
function TierCard({
  tier,
  description,
  total,
  features,
  recommended = false,
}: {
  tier: string
  description: string
  total: number
  features: string[]
  recommended?: boolean
}) {
  return (
    <div
      className={`relative rounded-xl border-2 p-5 ${
        recommended
          ? 'border-amber-500 bg-amber-50/50'
          : 'border-slate-200 bg-white'
      }`}
    >
      {recommended && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="inline-block px-3 py-1 bg-amber-500 text-white text-xs font-semibold rounded-full">
            Recommended
          </span>
        </div>
      )}
      <h4 className="text-lg font-bold text-slate-900 mt-1">{tier}</h4>
      <p className="text-sm text-slate-600 mt-1 mb-4">{description}</p>
      <div className="text-2xl font-bold text-amber-700 mb-4">
        {total > 0 ? formatCurrency(total) : 'N/A'}
      </div>
      <ul className="space-y-2">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
            <svg
              className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
            {feature}
          </li>
        ))}
      </ul>
    </div>
  )
}

// Line Item Row Component
function LineItemRow({
  item,
  hasSteel,
}: {
  item: SalesSummaryLineItem
  hasSteel: boolean
}) {
  return (
    <tr className="border-t border-slate-100 hover:bg-slate-50">
      <td className="px-6 py-3 text-sm text-slate-700">{item.label}</td>
      <td className="px-4 py-3 text-sm text-slate-900 text-right">
        {item.prestige > 0 ? formatCurrency(item.prestige) : '-'}
      </td>
      <td className="px-4 py-3 text-sm text-slate-900 text-right">
        {item.heritage > 0 ? formatCurrency(item.heritage) : '-'}
      </td>
      <td className="px-4 py-3 text-sm text-slate-900 text-right">
        {item.standard > 0 ? formatCurrency(item.standard) : '-'}
      </td>
      {hasSteel && (
        <td className="px-4 py-3 text-sm text-slate-900 text-right">
          {item.steel > 0 ? formatCurrency(item.steel) : '-'}
        </td>
      )}
    </tr>
  )
}
