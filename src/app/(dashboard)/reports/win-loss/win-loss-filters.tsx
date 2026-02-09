'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { DateRangePicker, getDefaultDateRange, type DateRange } from '../components/date-range-picker'

export function WinLossFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentRange: DateRange = {
    startDate: searchParams.get('startDate') || getDefaultDateRange().startDate,
    endDate: searchParams.get('endDate') || getDefaultDateRange().endDate,
  }

  const handleDateChange = (range: DateRange) => {
    const params = new URLSearchParams()
    params.set('startDate', range.startDate)
    params.set('endDate', range.endDate)
    router.push(`/reports/win-loss?${params.toString()}`)
  }

  return (
    <DateRangePicker value={currentRange} onChange={handleDateChange} />
  )
}
