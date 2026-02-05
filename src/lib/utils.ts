import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '$0.00'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return ''
  const d = new Date(date)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d)
}

export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return ''
  const d = new Date(date)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d)
}

export function formatNumber(num: number | null | undefined, decimals = 2): string {
  if (num === null || num === undefined) return '0'
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num)
}

export function formatPercent(num: number | null | undefined): string {
  if (num === null || num === undefined) return '0%'
  return `${(num * 100).toFixed(1)}%`
}

export function calculateLF(width: number, length: number): number {
  return (2 * (width + length)) / 12
}

export function calculateSF(width: number, length: number): number {
  return (width * length) / 144
}

export function generatePublicToken(): string {
  return crypto.randomUUID()
}

export function getStageColor(stage: string): string {
  switch (stage) {
    case 'Lead - Cold':
      return 'stage-lead-cold'
    case 'Qualified Prospect':
      return 'stage-qualified'
    case 'ROM':
      return 'stage-rom'
    case 'Proposal Sent':
      return 'stage-proposal'
    case 'Closed Won':
      return 'stage-won'
    case 'Closed Lost':
      return 'stage-lost'
    default:
      return ''
  }
}

export function getTemperatureColor(temp: string | null | undefined): string {
  switch (temp) {
    case 'Hot':
      return 'temp-hot'
    case 'Warm':
      return 'temp-warm'
    case 'Cold':
      return 'temp-cold'
    default:
      return ''
  }
}

export function getTierColor(tier: string | null | undefined): string {
  switch (tier) {
    case 'Tier 1':
      return 'tier-1'
    case 'Tier 2':
      return 'tier-2'
    case 'Tier 3':
      return 'tier-3'
    default:
      return ''
  }
}

export function getTierWeight(tier: string | null | undefined): number {
  switch (tier) {
    case 'Tier 1':
      return 0.75
    case 'Tier 2':
      return 0.50
    case 'Tier 3':
      return 0.20
    default:
      return 0
  }
}

export function getStageProbability(stage: string): number {
  switch (stage) {
    case 'Lead - Cold':
      return 0.05
    case 'Qualified Prospect':
      return 0.20
    case 'ROM':
      return 0.40
    case 'Proposal Sent':
      return 0.60
    case 'Closed Won':
      return 1.00
    case 'Closed Lost':
      return 0
    default:
      return 0
  }
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}
