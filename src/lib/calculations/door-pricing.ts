/**
 * Door Pricing Calculation Engine
 *
 * Calculates pricing for door restoration with Heritage and Standard tiers
 */

import type { BidSheetFinancials, BidSheetDoor, TreatmentTier } from '@/types/database'

export interface DoorCalculationResult {
  // Metrics
  lf: number // Linear feet (perimeter)
  sf: number // Square feet
  jamb_bf: number
  slab_bf: number
  int_trim_lf: number
  ext_trim_lf: number

  // Cost breakdowns
  jamb_cost: number
  slab_cost: number
  glass_cost: number
  panel_cost: number
  install_cost: number
  remove_cost: number
  trim_cost: number
  hardware_cost: number
  ws_cost: number
  mobil_admin: number
  total: number
}

/**
 * Calculate door perimeter in linear feet
 */
export function calculateDoorLF(width: number | null, length: number | null): number {
  if (!width || !length) return 0
  return (2 * (width + length)) / 12
}

/**
 * Calculate door square feet
 */
export function calculateDoorSF(width: number | null, length: number | null): number {
  if (!width || !length) return 0
  return (width * length) / 144
}

/**
 * Calculate jamb restoration cost
 */
export function calculateJambCost(
  lf: number,
  treatment: TreatmentTier | null,
  financials: BidSheetFinancials
): number {
  if (!treatment) return 0

  const hrsPerLF = treatment === 'Heritage'
    ? financials.heritage_jamb_hrs_per_lf
    : financials.standard_jamb_hrs_per_lf

  const hours = lf * hrsPerLF
  return hours * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate slab restoration cost
 */
export function calculateSlabCost(
  sf: number,
  treatment: TreatmentTier | null,
  financials: BidSheetFinancials
): number {
  if (!treatment) return 0

  const hrsPerSF = treatment === 'Heritage'
    ? financials.heritage_slab_hrs_per_sf
    : financials.standard_slab_hrs_per_sf

  const hours = sf * hrsPerSF
  return hours * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate glass/lite cost for doors
 */
export function calculateDoorGlassCost(
  numLites: number,
  glassSF: number | null,
  treatment: TreatmentTier | null,
  financials: BidSheetFinancials
): number {
  if (!numLites || numLites === 0) return 0

  const hrsPerLite = treatment === 'Heritage'
    ? financials.heritage_hrs_per_lite_door
    : financials.standard_hrs_per_lite_door

  const laborHours = numLites * hrsPerLite
  const laborCost = laborHours * financials.hourly_rate * financials.overhead_markup

  // Material cost for glass
  const actualGlassSF = glassSF || numLites * 2 // Estimate 2 SF per lite if not specified
  const materialCost = actualGlassSF * 5 // Average glass cost per SF

  return laborCost + materialCost
}

/**
 * Calculate panel cost for doors
 */
export function calculatePanelCost(
  numPanels: number,
  treatment: TreatmentTier | null,
  financials: BidSheetFinancials
): number {
  if (!numPanels || numPanels === 0) return 0

  const hrsPerPanel = treatment === 'Heritage'
    ? financials.heritage_hrs_per_panel
    : financials.standard_hrs_per_panel

  const hours = numPanels * hrsPerPanel
  return hours * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate door installation cost
 */
export function calculateDoorInstallCost(
  installJamb: boolean,
  financials: BidSheetFinancials
): number {
  if (!installJamb) return 0
  return financials.door_jamb_install_hrs * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate door removal cost
 */
export function calculateDoorRemoveCost(
  removeJamb: boolean,
  financials: BidSheetFinancials
): number {
  if (!removeJamb) return 0
  return financials.door_jamb_remove_hrs * financials.hourly_rate * financials.overhead_markup
}

/**
 * Calculate door trim cost
 */
export function calculateDoorTrimCost(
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
 * Calculate door weatherstrip cost
 */
export function calculateDoorWSCost(
  weatherstrip: boolean,
  lf: number,
  financials: BidSheetFinancials
): number {
  if (!weatherstrip) return 0

  const materialCost = lf * financials.weatherstrip_mat_per_lf
  const laborHours = lf / financials.weatherstrip_lf_per_hr
  const laborCost = laborHours * financials.hourly_rate * financials.overhead_markup

  return materialCost + laborCost
}

/**
 * Calculate door build cost (for new builds)
 */
export function calculateDoorBuildCost(
  jambType: string | null,
  slabType: string | null,
  numPanels: number,
  numLites: number,
  financials: BidSheetFinancials
): { jambBuildCost: number; slabBuildCost: number } {
  let jambBuildCost = 0
  let slabBuildCost = 0

  if (jambType === 'Build') {
    const hours = financials.door_jamb_build_hrs + financials.door_jamb_build_finish_hrs
    jambBuildCost = hours * financials.hourly_rate * financials.overhead_markup
  }

  if (slabType === 'Build') {
    let hours = financials.door_slab_build_hrs + financials.door_slab_build_finish_hrs
    // Add hours for panels and lites
    hours += numPanels * financials.door_build_hrs_per_panel
    hours += numLites * financials.door_build_hrs_per_lite
    hours += (numPanels + numLites) * financials.door_lite_panel_build_finish_hrs

    slabBuildCost = hours * financials.hourly_rate * financials.overhead_markup
  }

  return { jambBuildCost, slabBuildCost }
}

/**
 * Main door pricing calculation
 */
export function calculateDoorPricing(
  door: BidSheetDoor,
  financials: BidSheetFinancials
): DoorCalculationResult {
  const count = door.count || 1

  // Calculate metrics
  const lf = calculateDoorLF(door.width, door.length) * count
  const sf = calculateDoorSF(door.width, door.length) * count

  // Estimate board feet
  const jambBF = lf * 0.5 // Estimate
  const slabBF = sf * 0.75 // Estimate

  // Estimate trim LF
  const intTrimLF = lf * 0.75
  const extTrimLF = lf * 0.75

  // Calculate restoration costs
  const jambCost = calculateJambCost(lf, door.treatment, financials)
  const slabCost = calculateSlabCost(sf, door.treatment, financials)
  const glassCost = calculateDoorGlassCost(door.num_lites, door.glass_sf, door.treatment, financials)
  const panelCost = calculatePanelCost(door.num_panels, door.treatment, financials)

  // Calculate build costs if applicable
  const buildCosts = calculateDoorBuildCost(
    door.jamb_type,
    door.slab_type,
    door.num_panels,
    door.num_lites,
    financials
  )

  // Calculate other costs
  const installCost = calculateDoorInstallCost(door.install_jamb, financials) * count
  const removeCost = calculateDoorRemoveCost(door.remove_jamb, financials) * count
  const trimCost = calculateDoorTrimCost(intTrimLF, extTrimLF, financials)
  const hardwareCost = door.hardware_cost || 0
  const wsCost = calculateDoorWSCost(door.weatherstrip, lf, financials)

  // Materials
  const materialCost = financials.materials_per_door * count

  // Calculate subtotal
  const subtotal = jambCost + slabCost + glassCost + panelCost +
                   buildCosts.jambBuildCost + buildCosts.slabBuildCost +
                   installCost + removeCost + trimCost + hardwareCost +
                   wsCost + materialCost

  // Calculate mobilization/admin
  const mobilAdmin = subtotal * (financials.mobilization_pct + financials.admin_pct)

  // Calculate total with margin
  const total = (subtotal + mobilAdmin) / (1 - financials.gross_margin)

  return {
    lf,
    sf,
    jamb_bf: jambBF,
    slab_bf: slabBF,
    int_trim_lf: intTrimLF,
    ext_trim_lf: extTrimLF,
    jamb_cost: jambCost + buildCosts.jambBuildCost,
    slab_cost: slabCost + buildCosts.slabBuildCost,
    glass_cost: glassCost,
    panel_cost: panelCost,
    install_cost: installCost,
    remove_cost: removeCost,
    trim_cost: trimCost,
    hardware_cost: hardwareCost,
    ws_cost: wsCost,
    mobil_admin: mobilAdmin,
    total: Math.round(total * 100) / 100,
  }
}

/**
 * Calculate totals for all doors in a bid sheet
 */
export function calculateDoorTotals(
  doors: BidSheetDoor[],
  financials: BidSheetFinancials
): {
  total: number
  totalLF: number
  totalSF: number
  totalJambBF: number
  totalSlabBF: number
  doorCount: number
} {
  let total = 0
  let totalLF = 0
  let totalSF = 0
  let totalJambBF = 0
  let totalSlabBF = 0
  let doorCount = 0

  for (const door of doors) {
    const result = calculateDoorPricing(door, financials)
    total += result.total
    totalLF += result.lf
    totalSF += result.sf
    totalJambBF += result.jamb_bf
    totalSlabBF += result.slab_bf
    doorCount += door.count || 1
  }

  return {
    total: Math.round(total * 100) / 100,
    totalLF: Math.round(totalLF * 100) / 100,
    totalSF: Math.round(totalSF * 100) / 100,
    totalJambBF: Math.round(totalJambBF * 100) / 100,
    totalSlabBF: Math.round(totalSlabBF * 100) / 100,
    doorCount,
  }
}
