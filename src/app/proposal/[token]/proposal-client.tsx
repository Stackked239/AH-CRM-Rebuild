'use client'

import { useState, useTransition } from 'react'
import { approveProposalAction, requestChangesAction } from './actions'
import type { TreatmentTier } from '@/types/database'

interface ProposalClientProps {
  token: string
  status: string
  hasSteel: boolean
  approvedByName: string | null
  selectedTier: TreatmentTier | null
  changeRequestNotes: string | null
}

export function ProposalClient({
  token,
  status,
  hasSteel,
  approvedByName,
  selectedTier,
  changeRequestNotes,
}: ProposalClientProps) {
  const [isPending, startTransition] = useTransition()
  const [showChangeForm, setShowChangeForm] = useState(false)
  const [selectedTierValue, setSelectedTierValue] = useState<TreatmentTier>('Heritage')
  const [approverName, setApproverName] = useState('')
  const [signatureConfirmed, setSignatureConfirmed] = useState(false)
  const [changeNotes, setChangeNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleApprove = () => {
    if (!approverName.trim()) {
      setError('Please enter your name')
      return
    }
    if (!signatureConfirmed) {
      setError('Please confirm your electronic signature')
      return
    }

    setError(null)
    startTransition(async () => {
      const result = await approveProposalAction(token, selectedTierValue, approverName)
      if (result.success) {
        setSuccess('Proposal approved successfully!')
      } else {
        setError(result.error || 'Failed to approve proposal')
      }
    })
  }

  const handleRequestChanges = () => {
    if (!changeNotes.trim()) {
      setError('Please describe the changes you need')
      return
    }

    setError(null)
    startTransition(async () => {
      const result = await requestChangesAction(token, changeNotes)
      if (result.success) {
        setSuccess('Change request submitted successfully!')
        setShowChangeForm(false)
      } else {
        setError(result.error || 'Failed to submit change request')
      }
    })
  }

  // Already approved state
  if (status === 'approved') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-green-900">Proposal Approved</h3>
            <p className="text-green-700 mt-1">
              Thank you for approving this proposal{approvedByName ? `, ${approvedByName}` : ''}!
              {selectedTier && ` You selected the ${selectedTier} tier.`}
            </p>
            <p className="text-sm text-green-600 mt-3">
              Our team will contact you shortly to schedule your project and discuss next steps.
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Changes requested state
  if (status === 'changes_requested') {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-amber-900">Changes Requested</h3>
            <p className="text-amber-700 mt-1">
              Your change request has been submitted. Our team will review it and provide a revised proposal.
            </p>
            {changeRequestNotes && (
              <div className="mt-4 p-3 bg-white rounded-lg border border-amber-200">
                <p className="text-sm font-medium text-amber-800">Your notes:</p>
                <p className="text-sm text-amber-700 mt-1">{changeRequestNotes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Pending approval state - show approval form
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
      {/* Success/Error Messages */}
      {error && (
        <div className="mx-6 mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
      {success && (
        <div className="mx-6 mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-700">{success}</p>
        </div>
      )}

      {!showChangeForm ? (
        <>
          {/* Approval Form */}
          <div className="px-6 py-5 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">Ready to Proceed?</h3>
            <p className="text-sm text-slate-600 mt-1">
              Select your preferred tier and approve this proposal to begin your restoration project.
            </p>
          </div>
          <div className="p-6 space-y-6">
            {/* Tier Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">
                Select Restoration Tier
              </label>
              <div className={`grid gap-3 ${hasSteel ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-3'}`}>
                {(['Prestige', 'Heritage', 'Standard'] as TreatmentTier[]).map((tier) => (
                  <TierRadio
                    key={tier}
                    tier={tier}
                    selected={selectedTierValue === tier}
                    onChange={() => setSelectedTierValue(tier)}
                  />
                ))}
                {hasSteel && (
                  <TierRadio
                    tier="Steel"
                    selected={selectedTierValue === 'Steel'}
                    onChange={() => setSelectedTierValue('Steel')}
                  />
                )}
              </div>
            </div>

            {/* Approver Name */}
            <div>
              <label htmlFor="approverName" className="block text-sm font-medium text-slate-700 mb-2">
                Your Full Name
              </label>
              <input
                type="text"
                id="approverName"
                value={approverName}
                onChange={(e) => setApproverName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-colors"
              />
            </div>

            {/* Signature Confirmation */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="signature"
                checked={signatureConfirmed}
                onChange={(e) => setSignatureConfirmed(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
              />
              <label htmlFor="signature" className="text-sm text-slate-600">
                I confirm that my name above serves as my electronic signature and that I authorize
                Austin Historical to proceed with the restoration work as described in this proposal
                at the selected tier level.
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleApprove}
                disabled={isPending}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isPending ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Approve Proposal
                  </>
                )}
              </button>
              <button
                onClick={() => setShowChangeForm(true)}
                disabled={isPending}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-700 font-medium rounded-lg border border-slate-300 hover:bg-slate-50 focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                </svg>
                Request Changes
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Change Request Form */}
          <div className="px-6 py-5 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">Request Changes</h3>
            <p className="text-sm text-slate-600 mt-1">
              Let us know what modifications you'd like to see in this proposal.
            </p>
          </div>
          <div className="p-6 space-y-6">
            <div>
              <label htmlFor="changeNotes" className="block text-sm font-medium text-slate-700 mb-2">
                Describe the changes you need
              </label>
              <textarea
                id="changeNotes"
                value={changeNotes}
                onChange={(e) => setChangeNotes(e.target.value)}
                placeholder="Please describe what changes you'd like us to make to this proposal..."
                rows={5}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-colors resize-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleRequestChanges}
                disabled={isPending}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isPending ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Submitting...
                  </>
                ) : (
                  'Submit Change Request'
                )}
              </button>
              <button
                onClick={() => {
                  setShowChangeForm(false)
                  setError(null)
                }}
                disabled={isPending}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-700 font-medium rounded-lg border border-slate-300 hover:bg-slate-50 focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// Tier Radio Button Component
function TierRadio({
  tier,
  selected,
  onChange,
}: {
  tier: string
  selected: boolean
  onChange: () => void
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`relative flex items-center justify-center px-4 py-3 rounded-lg border-2 transition-all ${
        selected
          ? 'border-amber-500 bg-amber-50 text-amber-800'
          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
      }`}
    >
      {selected && (
        <span className="absolute top-2 right-2">
          <svg className="w-4 h-4 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </span>
      )}
      <span className="font-medium">{tier}</span>
    </button>
  )
}
