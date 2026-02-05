/**
 * Window Pricing Calculation Engine
 *
 * Calculates pricing for window restoration across 4 tiers:
 * - Prestige: Full restoration with highest quality finish
 * - Heritage: High-quality restoration
 * - Standard: Basic restoration
 * - Steel: Steel window specific calculations
 */

import type { BidSheetFinancials, BidSheetWindow, TreatmentTier } from '@/types/database'

export interface WindowCalculationResult {
  // Metrics
  lf: number // Linear feet
  sf: number // Square feet
  ui_plus: number // UI+ (lite calculation)
  glass_sf: number // Glass square feet
  sash_bf: number // Sash board feet
  jamb_bf: number // Jamb board feet
  int_trim_lf: number
  ext_trim_lf: number

  // Cost breakdowns
  site_cost: number
  sash_cost: number
  sundries_cost: number
  ws_cost: number // Weatherstrip
  trim_cost: number
  install_cost: number
  remove_cost: number
  sill_cost: number
  hardware_cost: number
  glass_cost: number
  storm_cost: number
  screen_cost: number
  care_plus_cost: number
  subtotal: number
  mobil_admin: number
  total: number

  // Tier-specific prices
  price_prestige: number
  price_heritage: number
  price_standard: number
  price_steel: number
}

/**
 * Calculate linear feet from width and length (in inches)
 * LF = 2 × (width + length) / 12
 */
export function calculateLF(width: number | null, length: number | null): number {
  if (!width || !length) return 0
  return (2 * (width + length)) / 12
}

/**
 * Calculate square feet from width and length (in inches)
 * SF = (width × length) / 144
 */
export function calculateSF(width: number | null, length: number | null): number {
  if (!width || !length) return 0
  return (width * length) / 144
}

/**
 * Calculate UI+ (unit index plus) for sash calculations
 * UI+ = total_lites × sash_thickness (adjusted)
 */
export function calculateUIPlus(
  totalLites: number | null,
  sashThickness: number | null,
  width: number | null,
  length: number | null
): number {
  if (!totalLites || !sashThickness) return 0
  // Base calculation - can be adjusted based on sash dimensions
  const baseUI = totalLites * (sashThickness || 1.375)
  return baseUI
}

/**
 * Calculate glass square feet based on lite configuration
 */
export function calculateGlassSF(
  topLites: number | null,
  botLites: number | null,
  leftLites: number | null,
  rightLites: number | null,
  width: number | null,
  length: number | null
): number {
  if (!width || !length) return 0

  const totalLites = (topLites || 0) + (botLites || 0) + (leftLites || 0) + (rightLites || 0)
  if (totalLites === 0) return 0

  // Estimate glass area as percentage of total window area
  // Typical glass takes ~70% of sash area
  const windowSF = calculateSF(width, length)
  return windowSF * 0.70
}

/**
 * Calculate sash board feet for Accoya lumber
 * Uses divisor from financials for precise calculation
 */
export function calculateSashBF(
  width: number | null,
  length: number | null,
  totalLites: number | null,
  sashThickness: number | null,
  financials: BidSheetFinancials
): number {
  if (!width || !length) return 0

  const sf = calculateSF(width, length)
  const liteBF = (totalLites || 0) * financials.accoya_bf_per_lite

  // Base calculation using divisor
  return (sf / financials.accoya_bf_sash_divisor) + liteBF
}

/**
 * Calculate site/jamb hours based on treatment tier
 */
export function calculateSiteHours(
  lf: number,
  treatment: TreatmentTier | null,
  financials: BidSheetFinancials
): number {
  if (!treatment) return 0

  switch (treatment) {
    case 'Prestige':
      return lf * financials.prestige_hrs_per_lf
    case 'Heritage':
      return lf * financials.heritage_hrs_per_lf
    case 'Standard':
      return lf * financials.standard_hrs_per_lf
    case 'Steel':
      return lf * financials.steel_frame_hrs_per_lf
    default:
      return 0
  }
}

/**
 * Calculate sash restoration hours
 */
export function calculateSashHours(
  uiPlus: number,
  numSash: number,
  sashThickness: number | null,
  financials: BidSheetFinancials
): number {
  let hours = uiPlus * financials.heritage_hrs_per_ui_plus
  hours += numSash * financials.admin_hrs_per_sash

  // Add extra hours for thick sash (1 3/4"+)
  if (sashThickness && sashThickness >= 1.75) {
    hours += numSash * financials.thick_sash_addtl_hrs
  }

  return hours
}

/**
 * Calculate weatherstrip cost
 */
export function calculateWeatherstripCost(
  lf: number,
  weatherstrip: boolean,
  financials: BidSheetFinancials
): number {
  if (!weatherstrip) return 0

  const materialCost = lf * financials.weatherstrip_mat_per_lf
  const laborHours = lf / financials.weatherstrip_lf_per_hr
  const laborCost = laborHours * financials.hourly_rate * financials.overhead_markup

  return materialCost + laborCost
}

/**
 * Calculate trim cost
 */
export function calculateTrimCost(
  intTrimLF: number,
  extTrimLF: number,
  financials: BidSheetFinancials
): number {
  const restoreHours = intTrimLF * financials.trim_hrs_per_lf_restore
  const installHours = extTrimLF * financials.trim_hrs_per_lf_install
  const totalHours = restoreHours + installHours

  return totalHours * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate installation cost
 */
export function calculateInstallCost(
  installJamb: boolean,
  financials: BidSheetFinancials
): number {
  if (!installJamb) return 0
  return financials.install_hrs_per_jamb * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate removal cost
 */
export function calculateRemoveCost(
  removeJamb: boolean,
  financials: BidSheetFinancials
): number {
  if (!removeJamb) return 0
  return financials.remove_hrs_per_jamb * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate sill replacement cost
 */
export function calculateSillCost(
  sillReplace: boolean,
  subSillReplace: boolean,
  lf: number,
  financials: BidSheetFinancials
): number {
  if (!sillReplace && !subSillReplace) return 0

  // Estimate sill cost based on LF and materials
  const materialCost = lf * 18.74 // Window sill material cost per LF
  const laborHours = sillReplace ? 2 : 1 // More hours for full sill replacement
  const laborCost = laborHours * financials.hourly_rate * financials.overhead_markup

  return materialCost + laborCost
}

/**
 * Calculate storm window cost
 */
export function calculateStormCost(
  stormType: string | null,
  sf: number,
  financials: BidSheetFinancials
): number {
  if (!stormType) return 0

  const buildHours = financials.storm_build_hrs
  const finishHours = financials.storm_finish_hrs
  const installHours = financials.storm_install_hrs
  const totalHours = buildHours + finishHours + installHours

  const laborCost = totalHours * financials.hourly_rate * financials.overhead_markup
  const materialCost = financials.storm_materials_per_piece

  return laborCost + materialCost
}

/**
 * Calculate screen cost
 */
export function calculateScreenCost(
  screenType: string | null,
  screenDoor: string | null,
  financials: BidSheetFinancials
): number {
  if (!screenType && !screenDoor) return 0

  let cost = 0

  if (screenType) {
    const buildHours = financials.screen_build_hrs
    const finishHours = financials.screen_finish_hrs
    const installHours = financials.screen_install_hrs
    const totalHours = buildHours + finishHours + installHours

    cost += totalHours * financials.hourly_rate * financials.overhead_markup
    cost += financials.screen_materials_per_piece
  }

  if (screenDoor) {
    // Screen door types: A, B, C, G use abcg rates; D, E, F, H use defh rates
    const isSimpleType = ['A', 'B', 'C', 'G'].includes(screenDoor.toUpperCase())
    const buildHours = isSimpleType
      ? financials.screen_door_abcg_build_hrs
      : financials.screen_door_defh_build_hrs
    const finishHours = isSimpleType
      ? financials.screen_door_abcg_finish_hrs
      : financials.screen_door_defh_finish_hrs

    cost += (buildHours + finishHours) * financials.hourly_rate * financials.overhead_markup
  }

  return cost
}

/**
 * Calculate Austin Care+ cost
 */
export function calculateCarePlusCost(
  austinCarePlus: boolean,
  sf: number,
  financials: BidSheetFinancials
): number {
  if (!austinCarePlus) return 0

  return sf * financials.care_plus_per_sf * financials.care_plus_markup + financials.care_plus_mats
}

/**
 * Calculate steel window specific costs
 */
export function calculateSteelCost(
  lf: number,
  sf: number,
  totalLites: number | null,
  financials: BidSheetFinancials
): { site: number; shop: number; materials: number; blasting: number } {
  const lites = totalLites || 0

  const siteHours = sf * financials.steel_site_hrs_per_sf
  const shopHours = lites * financials.steel_shop_hrs_per_sash_lite
  const siteCost = siteHours * financials.hourly_rate * financials.overhead_markup
  const shopCost = shopHours * financials.hourly_rate * financials.overhead_markup

  const materialCost = (lites * financials.steel_materials_per_lite) +
                       (lf * financials.steel_materials_per_frame_lf)
  const blastingCost = lites * financials.steel_blasting_per_lite

  return {
    site: siteCost,
    shop: shopCost,
    materials: materialCost,
    blasting: blastingCost,
  }
}

/**
 * Main window pricing calculation
 */
export function calculateWindowPricing(
  window: BidSheetWindow,
  financials: BidSheetFinancials
): WindowCalculationResult {
  const count = window.count || 1

  // Calculate base metrics
  const lf = calculateLF(window.width, window.length) * count
  const sf = calculateSF(window.width, window.length) * count
  const totalLites = window.total_lites ||
    ((window.top_lites || 0) + (window.bot_lites || 0) +
     (window.left_lites || 0) + (window.right_lites || 0))
  const uiPlus = calculateUIPlus(totalLites, window.sash_thickness, window.width, window.length) * count
  const glassSF = calculateGlassSF(
    window.top_lites, window.bot_lites,
    window.left_lites, window.right_lites,
    window.width, window.length
  ) * count
  const sashBF = calculateSashBF(window.width, window.length, totalLites, window.sash_thickness, financials) * count
  const jambBF = (lf * 0.75) // Estimate jamb BF from LF

  // Estimate trim LF (typically 80% of window perimeter)
  const intTrimLF = lf * 0.8
  const extTrimLF = lf * 0.8

  // Calculate costs for Heritage tier (baseline)
  const numSash = 2 * count // Assume 2 sash per window (top/bottom)

  const siteHours = calculateSiteHours(lf, window.treatment, financials)
  const siteCost = siteHours * financials.hourly_rate * financials.overhead_markup

  const sashHours = calculateSashHours(uiPlus, numSash, window.sash_thickness, financials)
  const sashCost = sashHours * financials.hourly_rate * financials.overhead_markup

  const sundriesHours = financials.sundries_hrs_per_jamb * count
  const sundriesCost = sundriesHours * financials.hourly_rate * financials.overhead_markup

  const wsCost = calculateWeatherstripCost(lf, window.weatherstrip, financials)
  const trimCost = calculateTrimCost(intTrimLF, extTrimLF, financials)
  const installCost = calculateInstallCost(window.install_jamb, financials) * count
  const removeCost = calculateRemoveCost(window.remove_jamb, financials) * count
  const sillCost = calculateSillCost(window.sill_replace, window.sub_sill_replace, lf, financials)
  const hardwareCost = window.hardware_cost || 0
  const glassCost = glassSF * 5 // Average glass cost per SF
  const stormCost = calculateStormCost(window.austin_shield_storm, sf, financials)
  const screenCost = calculateScreenCost(window.screen, window.screen_door, financials)
  const carePlusCost = calculateCarePlusCost(window.austin_care_plus, sf, financials)

  // Calculate subtotal
  const subtotal = siteCost + sashCost + sundriesCost + wsCost + trimCost +
                   installCost + removeCost + sillCost + hardwareCost +
                   glassCost + stormCost + screenCost + carePlusCost

  // Calculate mobilization/admin
  const mobilAdmin = subtotal * (financials.mobilization_pct + financials.admin_pct)

  // Calculate total with margin
  const total = (subtotal + mobilAdmin) / (1 - financials.gross_margin)

  // Calculate tier-specific prices
  // Prestige: Premium pricing (~115% of Heritage)
  // Heritage: Baseline
  // Standard: Economy pricing (~85% of Heritage)
  // Steel: Different calculation path

  let price_prestige = total * 1.15
  let price_heritage = total
  let price_standard = total * 0.85
  let price_steel = 0

  // Steel-specific calculation
  if (window.treatment === 'Steel') {
    const steelCosts = calculateSteelCost(lf, sf, totalLites, financials)
    const steelSubtotal = steelCosts.site + steelCosts.shop + steelCosts.materials +
                          steelCosts.blasting + hardwareCost + glassCost
    const steelMobilAdmin = steelSubtotal * (financials.mobilization_pct + financials.admin_pct)
    price_steel = (steelSubtotal + steelMobilAdmin) / (1 - financials.gross_margin)

    // Set other tiers to 0 for steel windows
    price_prestige = 0
    price_heritage = 0
    price_standard = 0
  }

  return {
    // Metrics
    lf,
    sf,
    ui_plus: uiPlus,
    glass_sf: glassSF,
    sash_bf: sashBF,
    jamb_bf: jambBF,
    int_trim_lf: intTrimLF,
    ext_trim_lf: extTrimLF,

    // Costs
    site_cost: siteCost,
    sash_cost: sashCost,
    sundries_cost: sundriesCost,
    ws_cost: wsCost,
    trim_cost: trimCost,
    install_cost: installCost,
    remove_cost: removeCost,
    sill_cost: sillCost,
    hardware_cost: hardwareCost,
    glass_cost: glassCost,
    storm_cost: stormCost,
    screen_cost: screenCost,
    care_plus_cost: carePlusCost,
    subtotal,
    mobil_admin: mobilAdmin,
    total,

    // Tier prices
    price_prestige: Math.round(price_prestige * 100) / 100,
    price_heritage: Math.round(price_heritage * 100) / 100,
    price_standard: Math.round(price_standard * 100) / 100,
    price_steel: Math.round(price_steel * 100) / 100,
  }
}

/**
 * Calculate totals for all windows in a bid sheet
 */
export function calculateWindowTotals(
  windows: BidSheetWindow[],
  financials: BidSheetFinancials
): {
  totalPrestige: number
  totalHeritage: number
  totalStandard: number
  totalSteel: number
  totalLF: number
  totalSF: number
  totalSashBF: number
  totalJambBF: number
  windowCount: number
} {
  let totalPrestige = 0
  let totalHeritage = 0
  let totalStandard = 0
  let totalSteel = 0
  let totalLF = 0
  let totalSF = 0
  let totalSashBF = 0
  let totalJambBF = 0
  let windowCount = 0

  for (const window of windows) {
    const result = calculateWindowPricing(window, financials)
    totalPrestige += result.price_prestige
    totalHeritage += result.price_heritage
    totalStandard += result.price_standard
    totalSteel += result.price_steel
    totalLF += result.lf
    totalSF += result.sf
    totalSashBF += result.sash_bf
    totalJambBF += result.jamb_bf
    windowCount += window.count || 1
  }

  return {
    totalPrestige: Math.round(totalPrestige * 100) / 100,
    totalHeritage: Math.round(totalHeritage * 100) / 100,
    totalStandard: Math.round(totalStandard * 100) / 100,
    totalSteel: Math.round(totalSteel * 100) / 100,
    totalLF: Math.round(totalLF * 100) / 100,
    totalSF: Math.round(totalSF * 100) / 100,
    totalSashBF: Math.round(totalSashBF * 100) / 100,
    totalJambBF: Math.round(totalJambBF * 100) / 100,
    windowCount,
  }
}
