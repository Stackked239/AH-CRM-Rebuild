/**
 * Sales Summary Calculation Engine
 *
 * Aggregates pricing from Windows, Doors, Shutters, and Misc Items
 * into a comprehensive 4-tier sales summary for proposals
 */

import type {
  BidSheetFinancials,
  BidSheetWindow,
  BidSheetDoor,
  BidSheetShutter,
  BidSheetMiscItem,
  BidSheetTravel,
} from '@/types/database'
import { calculateWindowPricing, calculateWindowTotals } from './window-pricing'
import { calculateDoorPricing, calculateDoorTotals } from './door-pricing'
import { calculateShutterPricing, calculateShutterTotals } from './shutter-pricing'

export interface SalesSummaryLineItem {
  label: string
  prestige: number
  heritage: number
  standard: number
  steel: number
}

export interface SalesSummaryTotals {
  lineItems: SalesSummaryLineItem[]
  totals: {
    prestige: number
    heritage: number
    standard: number
    steel: number
  }
  bond?: {
    prestige: number
    heritage: number
    standard: number
    steel: number
  }
  travel?: number
  grandTotal: {
    prestige: number
    heritage: number
    standard: number
    steel: number
  }
}

/**
 * Calculate misc items total
 */
export function calculateMiscItemsTotal(
  items: BidSheetMiscItem[],
  financials: BidSheetFinancials
): number {
  let total = 0

  for (const item of items) {
    if (item.is_bond || item.is_contingency) continue // Handle separately

    const qty = item.qty || 1
    const laborCost = (item.labor_hrs + item.carpentry_hrs) * financials.hourly_rate * financials.overhead_markup
    const materialCost = item.materials_cost || (item.material_cost_per_item * qty)

    const subtotal = laborCost + materialCost
    const mobilAdmin = subtotal * (financials.mobilization_pct + financials.admin_pct)
    const itemTotal = (subtotal + mobilAdmin) / (1 - financials.gross_margin)

    total += itemTotal * qty
  }

  return Math.round(total * 100) / 100
}

/**
 * Calculate bond amount (percentage of total)
 */
export function calculateBond(
  items: BidSheetMiscItem[],
  subtotal: number
): number {
  const bondItem = items.find(i => i.is_bond)
  if (!bondItem) return 0

  // Bond is typically a percentage or fixed amount
  const bondPct = bondItem.contingency_pct || 0.02 // Default 2%
  return Math.round(subtotal * bondPct * 100) / 100
}

/**
 * Calculate contingency amount
 */
export function calculateContingency(
  items: BidSheetMiscItem[],
  subtotal: number
): number {
  const contingencyItem = items.find(i => i.is_contingency)
  if (!contingencyItem) return 0

  const pct = contingencyItem.contingency_pct || 0.06 // Default 6%
  return Math.round(subtotal * pct * 100) / 100
}

/**
 * Calculate travel total
 */
export function calculateTravelTotal(travel: BidSheetTravel | null): number {
  if (!travel) return 0
  return travel.travel_total || 0
}

/**
 * Generate complete sales summary from bid sheet data
 */
export function generateSalesSummary(
  windows: BidSheetWindow[],
  doors: BidSheetDoor[],
  shutters: BidSheetShutter[],
  miscItems: BidSheetMiscItem[],
  travel: BidSheetTravel | null,
  financials: BidSheetFinancials
): SalesSummaryTotals {
  // Calculate window totals by tier
  const windowTotals = calculateWindowTotals(windows, financials)

  // Calculate door totals (same price for all tiers except steel)
  const doorTotals = calculateDoorTotals(doors, financials)

  // Calculate shutter totals (same price for all tiers)
  const shutterTotals = calculateShutterTotals(shutters, financials)

  // Calculate misc items total
  const miscTotal = calculateMiscItemsTotal(miscItems, financials)

  // Build line items
  const lineItems: SalesSummaryLineItem[] = []

  // Windows - Restoration
  if (windows.length > 0) {
    // Group window costs by category
    let restorationPrestige = 0
    let restorationHeritage = 0
    let restorationStandard = 0
    let restorationSteel = 0

    let weatherstripTotal = 0
    let hardwareTotal = 0
    let trimTotal = 0
    let screensStormsTotal = 0
    let carePlusTotal = 0

    for (const window of windows) {
      const result = calculateWindowPricing(window, financials)

      // Main restoration cost (site + sash + sundries)
      const baseRestoration = result.site_cost + result.sash_cost + result.sundries_cost +
                              result.install_cost + result.remove_cost + result.sill_cost +
                              result.glass_cost

      // Apply tier multipliers
      restorationPrestige += baseRestoration * 1.15 / (1 - financials.gross_margin)
      restorationHeritage += baseRestoration / (1 - financials.gross_margin)
      restorationStandard += baseRestoration * 0.85 / (1 - financials.gross_margin)

      if (window.treatment === 'Steel') {
        restorationSteel += result.price_steel
      }

      // Aggregate other costs
      weatherstripTotal += result.ws_cost / (1 - financials.gross_margin)
      hardwareTotal += result.hardware_cost
      trimTotal += result.trim_cost / (1 - financials.gross_margin)
      screensStormsTotal += (result.storm_cost + result.screen_cost) / (1 - financials.gross_margin)
      carePlusTotal += result.care_plus_cost / (1 - financials.gross_margin)
    }

    // Window restoration line item
    lineItems.push({
      label: 'Window Restoration',
      prestige: Math.round(restorationPrestige * 100) / 100,
      heritage: Math.round(restorationHeritage * 100) / 100,
      standard: Math.round(restorationStandard * 100) / 100,
      steel: Math.round(restorationSteel * 100) / 100,
    })

    // Weatherstripping
    if (weatherstripTotal > 0) {
      lineItems.push({
        label: 'Weatherstripping',
        prestige: Math.round(weatherstripTotal * 100) / 100,
        heritage: Math.round(weatherstripTotal * 100) / 100,
        standard: Math.round(weatherstripTotal * 100) / 100,
        steel: 0,
      })
    }

    // Trim & Casing
    if (trimTotal > 0) {
      lineItems.push({
        label: 'Trim & Casing',
        prestige: Math.round(trimTotal * 100) / 100,
        heritage: Math.round(trimTotal * 100) / 100,
        standard: Math.round(trimTotal * 100) / 100,
        steel: 0,
      })
    }

    // Hardware
    if (hardwareTotal > 0) {
      lineItems.push({
        label: 'Hardware',
        prestige: Math.round(hardwareTotal * 100) / 100,
        heritage: Math.round(hardwareTotal * 100) / 100,
        standard: Math.round(hardwareTotal * 100) / 100,
        steel: Math.round(hardwareTotal * 100) / 100,
      })
    }

    // Screens & Storms
    if (screensStormsTotal > 0) {
      lineItems.push({
        label: 'Screens & Storms',
        prestige: Math.round(screensStormsTotal * 100) / 100,
        heritage: Math.round(screensStormsTotal * 100) / 100,
        standard: Math.round(screensStormsTotal * 100) / 100,
        steel: 0,
      })
    }

    // Austin Care+ 1yr
    if (carePlusTotal > 0) {
      lineItems.push({
        label: 'Austin Care+ (1yr)',
        prestige: Math.round(carePlusTotal * 100) / 100,
        heritage: Math.round(carePlusTotal * 100) / 100,
        standard: Math.round(carePlusTotal * 100) / 100,
        steel: 0,
      })
    }
  }

  // Doors
  if (doors.length > 0) {
    lineItems.push({
      label: 'Doors',
      prestige: doorTotals.total,
      heritage: doorTotals.total,
      standard: doorTotals.total * 0.85,
      steel: 0,
    })
  }

  // Shutters
  if (shutters.length > 0) {
    lineItems.push({
      label: 'Shutters',
      prestige: shutterTotals.total,
      heritage: shutterTotals.total,
      standard: shutterTotals.total,
      steel: 0,
    })
  }

  // Misc Items
  if (miscTotal > 0) {
    lineItems.push({
      label: 'Miscellaneous',
      prestige: miscTotal,
      heritage: miscTotal,
      standard: miscTotal,
      steel: miscTotal,
    })
  }

  // Calculate totals from line items
  const totals = {
    prestige: lineItems.reduce((sum, item) => sum + item.prestige, 0),
    heritage: lineItems.reduce((sum, item) => sum + item.heritage, 0),
    standard: lineItems.reduce((sum, item) => sum + item.standard, 0),
    steel: lineItems.reduce((sum, item) => sum + item.steel, 0),
  }

  // Round totals
  totals.prestige = Math.round(totals.prestige * 100) / 100
  totals.heritage = Math.round(totals.heritage * 100) / 100
  totals.standard = Math.round(totals.standard * 100) / 100
  totals.steel = Math.round(totals.steel * 100) / 100

  // Calculate bond
  const bondPrestige = calculateBond(miscItems, totals.prestige)
  const bondHeritage = calculateBond(miscItems, totals.heritage)
  const bondStandard = calculateBond(miscItems, totals.standard)
  const bondSteel = calculateBond(miscItems, totals.steel)

  const hasBond = bondPrestige > 0 || bondHeritage > 0 || bondStandard > 0 || bondSteel > 0

  // Calculate travel
  const travelTotal = calculateTravelTotal(travel)

  // Calculate grand totals
  const grandTotal = {
    prestige: Math.round((totals.prestige + bondPrestige + travelTotal) * 100) / 100,
    heritage: Math.round((totals.heritage + bondHeritage + travelTotal) * 100) / 100,
    standard: Math.round((totals.standard + bondStandard + travelTotal) * 100) / 100,
    steel: Math.round((totals.steel + bondSteel + (totals.steel > 0 ? travelTotal : 0)) * 100) / 100,
  }

  return {
    lineItems,
    totals,
    bond: hasBond ? {
      prestige: bondPrestige,
      heritage: bondHeritage,
      standard: bondStandard,
      steel: bondSteel,
    } : undefined,
    travel: travelTotal > 0 ? travelTotal : undefined,
    grandTotal,
  }
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

/**
 * Get summary totals as JSON for database storage
 */
export function getSummaryForStorage(summary: SalesSummaryTotals): {
  prestige_totals: Record<string, number>
  heritage_totals: Record<string, number>
  standard_totals: Record<string, number>
  steel_totals: Record<string, number>
} {
  const prestigeTotals: Record<string, number> = {}
  const heritageTotals: Record<string, number> = {}
  const standardTotals: Record<string, number> = {}
  const steelTotals: Record<string, number> = {}

  for (const item of summary.lineItems) {
    const key = item.label.toLowerCase().replace(/[^a-z0-9]/g, '_')
    prestigeTotals[key] = item.prestige
    heritageTotals[key] = item.heritage
    standardTotals[key] = item.standard
    steelTotals[key] = item.steel
  }

  prestigeTotals.subtotal = summary.totals.prestige
  heritageTotals.subtotal = summary.totals.heritage
  standardTotals.subtotal = summary.totals.standard
  steelTotals.subtotal = summary.totals.steel

  if (summary.bond) {
    prestigeTotals.bond = summary.bond.prestige
    heritageTotals.bond = summary.bond.heritage
    standardTotals.bond = summary.bond.standard
    steelTotals.bond = summary.bond.steel
  }

  if (summary.travel) {
    prestigeTotals.travel = summary.travel
    heritageTotals.travel = summary.travel
    standardTotals.travel = summary.travel
    steelTotals.travel = summary.travel
  }

  prestigeTotals.grand_total = summary.grandTotal.prestige
  heritageTotals.grand_total = summary.grandTotal.heritage
  standardTotals.grand_total = summary.grandTotal.standard
  steelTotals.grand_total = summary.grandTotal.steel

  return {
    prestige_totals: prestigeTotals,
    heritage_totals: heritageTotals,
    standard_totals: standardTotals,
    steel_totals: steelTotals,
  }
}
