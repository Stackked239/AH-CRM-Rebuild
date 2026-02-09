import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Project Proposal | Austin Historical',
  description: 'Review and approve your restoration proposal from Austin Historical',
}

export default function ProposalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      {children}
    </div>
  )
}
