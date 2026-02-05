/**
 * Shutter Pricing Calculation Engine
 *
 * Calculates pricing for shutter fabrication and installation
 * Supports 4 styles: Louvered, Board & Batten, Raised Panel, Shaker
 */

import type { BidSheetFinancials, BidSheetShutter, ShutterStyle } from '@/types/database'

export interface ShutterCalculationResult {
  // Metrics
  sf: number // Square feet
  bf: number // Board feet

  // Cost breakdowns
  build_cost: number
  panel_cost: number
  prime_cost: number
  paint_cost: number
  install_cost: number
  hardware_cost: number
  material_cost: number
  mobil_admin: number
  total: number
}

/**
 * Calculate shutter square feet
 */
export function calculateShutterSF(width: number | null, length: number | null): number {
  if (!width || !length) return 0
  return (width * length) / 144
}

/**
 * Calculate shutter board feet based on style and size
 */
export function calculateShutterBF(
  sf: number,
  style: ShutterStyle | null,
  thickness: number | null
): number {
  if (!sf) return 0

  // Thickness factor (default 1.25" = 1.0, thicker = more BF)
  const thicknessFactor = thickness ? thickness / 1.25 : 1.0

  // Style-specific multipliers for material usage
  const styleMultiplier: Record<ShutterStyle, number> = {
    'Louvered': 1.5, // More material for louvers
    'Board & Batten': 1.1, // Simple construction
    'Raised Panel': 1.3, // Panel complexity
    'Shaker': 1.2, // Moderate complexity
  }

  const multiplier = style ? styleMultiplier[style] : 1.2
  return sf * multiplier * thicknessFactor
}

/**
 * Get build hours per SF based on shutter style
 */
export function getBuildHrsPerSF(
  style: ShutterStyle | null,
  financials: BidSheetFinancials
): number {
  if (!style) return financials.shaker_build_hrs_per_sf

  switch (style) {
    case 'Louvered':
      return financials.louvered_build_hrs_per_sf
    case 'Board & Batten':
      return financials.board_batten_build_hrs_per_sf
    case 'Raised Panel':
      return financials.raised_panel_build_hrs_per_sf
    case 'Shaker':
      return financials.shaker_build_hrs_per_sf
    default:
      return financials.shaker_build_hrs_per_sf
  }
}

/**
 * Calculate shutter build cost
 */
export function calculateBuildCost(
  sf: number,
  style: ShutterStyle | null,
  numShutters: number,
  curved: boolean,
  financials: BidSheetFinancials
): number {
  const hrsPerSF = getBuildHrsPerSF(style, financials)
  let hours = sf * hrsPerSF * numShutters

  // Add 50% for curved shutters
  if (curved) {
    hours *= 1.5
  }

  return hours * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate panel cost within shutters
 */
export function calculateShutterPanelCost(
  numPanelsPerShutter: number,
  numShutters: number,
  financials: BidSheetFinancials
): number {
  const totalPanels = numPanelsPerShutter * numShutters
  const hours = totalPanels * financials.build_hrs_per_panel_shutter
  return hours * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate priming cost
 */
export function calculatePrimeCost(
  primed: boolean,
  numShutters: number,
  financials: BidSheetFinancials
): number {
  if (!primed) return 0
  const hours = numShutters * financials.prime_hrs_per_shutter
  return hours * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate painting cost
 */
export function calculatePaintCost(
  painted: boolean,
  numShutters: number,
  financials: BidSheetFinancials
): number {
  if (!painted) return 0
  const hours = numShutters * financials.paint_hrs_per_shutter
  return hours * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate installation cost
 */
export function calculateShutterInstallCost(
  install: boolean,
  numShutters: number,
  financials: BidSheetFinancials
): number {
  if (!install) return 0
  const hours = numShutters * financials.install_hrs_per_shutter
  return hours * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate material cost
 */
export function calculateShutterMaterialCost(
  numShutters: number,
  financials: BidSheetFinancials
): number {
  return numShutters * financials.materials_per_shutter
}

/**
 * Main shutter pricing calculation
 */
export function calculateShutterPricing(
  shutter: BidSheetShutter,
  financials: BidSheetFinancials
): ShutterCalculationResult {
  const numShutters = shutter.num_shutters || 1
  const numPanelsPerShutter = shutter.num_panels_per_shutter || 1

  // Calculate metrics
  const sf = calculateShutterSF(shutter.width, shutter.length)
  const bf = calculateShutterBF(sf, shutter.style, shutter.thickness)

  // Calculate costs
  const buildCost = calculateBuildCost(sf, shutter.style, numShutters, shutter.curved, financials)
  const panelCost = calculateShutterPanelCost(numPanelsPerShutter, numShutters, financials)
  const primeCost = calculatePrimeCost(shutter.primed, numShutters, financials)
  const paintCost = calculatePaintCost(shutter.painted, numShutters, financials)
  const installCost = calculateShutterInstallCost(shutter.install, numShutters, financials)
  const hardwareCost = shutter.hardware_cost || 0
  const materialCost = calculateShutterMaterialCost(numShutters, financials)

  // Calculate subtotal
  const subtotal = buildCost + panelCost + primeCost + paintCost +
                   installCost + hardwareCost + materialCost

  // Calculate mobilization/admin
  const mobilAdmin = subtotal * (financials.mobilization_pct + financials.admin_pct)

  // Calculate total with margin
  const total = (subtotal + mobilAdmin) / (1 - financials.gross_margin)

  return {
    sf,
    bf,
    build_cost: buildCost,
    panel_cost: panelCost,
    prime_cost: primeCost,
    paint_cost: paintCost,
    install_cost: installCost,
    hardware_cost: hardwareCost,
    material_cost: materialCost,
    mobil_admin: mobilAdmin,
    total: Math.round(total * 100) / 100,
  }
}

/**
 * Calculate totals for all shutters in a bid sheet
 */
export function calculateShutterTotals(
  shutters: BidSheetShutter[],
  financials: BidSheetFinancials
): {
  total: number
  totalSF: number
  totalBF: number
  shutterCount: number
} {
  let total = 0
  let totalSF = 0
  let totalBF = 0
  let shutterCount = 0

  for (const shutter of shutters) {
    const result = calculateShutterPricing(shutter, financials)
    total += result.total
    totalSF += result.sf
    totalBF += result.bf
    shutterCount += shutter.num_shutters || 1
  }

  return {
    total: Math.round(total * 100) / 100,
    totalSF: Math.round(totalSF * 100) / 100,
    totalBF: Math.round(totalBF * 100) / 100,
    shutterCount,
  }
}
