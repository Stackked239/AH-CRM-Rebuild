'use client'

import { useCallback, useEffect, useState } from 'react'
import { MapPin, Car, Hotel, Calculator } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import type { BidSheetTravel, BidSheetFinancials, OriginLocation } from '@/types/database'
import { formatCurrency } from '@/lib/calculations/sales-summary'

interface TravelCalculatorProps {
  bidSheetId: string
  travel: BidSheetTravel | null
  financials: BidSheetFinancials
  onChange: (travel: BidSheetTravel | null) => void
}

const ORIGIN_LOCATIONS: { value: OriginLocation; label: string; mileageBase: number }[] = [
  { value: 'Orlando', label: 'Orlando (FL)', mileageBase: 0 },
  { value: 'Tampa', label: 'Tampa (FL)', mileageBase: 85 },
  { value: 'Savannah', label: 'Savannah (GA)', mileageBase: 280 },
  { value: 'Birmingham', label: 'Birmingham (AL)', mileageBase: 440 },
]

const DEFAULT_PER_DIEM = 75
const DEFAULT_MILEAGE_RATE = 0.67

function createEmptyTravel(bidSheetId: string): BidSheetTravel {
  return {
    id: crypto.randomUUID(),
    bid_sheet_id: bidSheetId,
    craftsmen: 2,
    cells: 1,
    working_site_days: 5,
    trips: 1,
    days_away: 5,
    remove_restore_hrs: 0,
    install_hrs: 0,
    misc_rr_hrs: 0,
    misc_install_hrs: 0,
    is_overnight: false,
    is_commuter: true,
    is_commercial_project: false,
    is_overtime: false,
    origin_location: 'Orlando',
    destination_address: null,
    travel_labor: 0,
    per_diem_rate: DEFAULT_PER_DIEM,
    per_diem_total: 0,
    lodging: 0,
    mileage_rate: DEFAULT_MILEAGE_RATE,
    total_mileage: 0,
    travel_total: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

function calculateTravelCosts(travel: BidSheetTravel, financials: BidSheetFinancials): BidSheetTravel {
  const craftsmen = travel.craftsmen || 2
  const trips = travel.trips || 1
  const daysAway = travel.days_away || 0

  // Find origin mileage base
  const origin = ORIGIN_LOCATIONS.find(o => o.value === travel.origin_location)
  const baseMileage = origin?.mileageBase || 0

  // Calculate total mileage (round trip per trip)
  const totalMileage = baseMileage * 2 * trips

  // Calculate mileage cost
  const mileageCost = totalMileage * travel.mileage_rate

  // Calculate per diem (per person per day)
  const perDiemTotal = travel.is_overnight
    ? craftsmen * daysAway * travel.per_diem_rate
    : 0

  // Calculate lodging (assume shared rooms)
  const roomsNeeded = Math.ceil(craftsmen / 2)
  const lodgingTotal = travel.is_overnight
    ? roomsNeeded * daysAway * (travel.lodging || 150)
    : 0

  // Calculate travel labor hours (drive time)
  // Assume 2 hours each way per trip
  const driveHours = trips * 4 * craftsmen
  const travelLabor = driveHours * financials.hourly_rate * financials.overhead_markup

  // Calculate total
  const travelTotal = mileageCost + perDiemTotal + lodgingTotal + travelLabor

  return {
    ...travel,
    total_mileage: totalMileage,
    per_diem_total: perDiemTotal,
    travel_labor: travelLabor,
    travel_total: Math.round(travelTotal * 100) / 100,
    updated_at: new Date().toISOString(),
  }
}

export function TravelCalculator({
  bidSheetId,
  travel,
  financials,
  onChange,
}: TravelCalculatorProps) {
  const [localTravel, setLocalTravel] = useState<BidSheetTravel>(
    travel || createEmptyTravel(bidSheetId)
  )

  // Recalculate when inputs change
  useEffect(() => {
    const calculated = calculateTravelCosts(localTravel, financials)
    if (calculated.travel_total !== localTravel.travel_total) {
      setLocalTravel(calculated)
      onChange(calculated)
    }
  }, [
    localTravel.craftsmen,
    localTravel.trips,
    localTravel.days_away,
    localTravel.origin_location,
    localTravel.mileage_rate,
    localTravel.per_diem_rate,
    localTravel.is_overnight,
    localTravel.lodging,
    financials,
  ])

  const updateTravel = useCallback(
    (field: keyof BidSheetTravel, value: unknown) => {
      setLocalTravel((prev) => ({
        ...prev,
        [field]: value,
        updated_at: new Date().toISOString(),
      }))
    },
    []
  )

  // Sync to parent
  useEffect(() => {
    onChange(localTravel)
  }, [localTravel, onChange])

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Input Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Travel Configuration
          </CardTitle>
          <CardDescription>Configure project travel requirements and costs</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Origin & Destination */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Location</h3>
            <div className="grid gap-4">
              <div>
                <Label>Origin Location</Label>
                <Select
                  value={localTravel.origin_location || ''}
                  onValueChange={(v) => updateTravel('origin_location', v as OriginLocation)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select origin" />
                  </SelectTrigger>
                  <SelectContent>
                    {ORIGIN_LOCATIONS.map((loc) => (
                      <SelectItem key={loc.value} value={loc.value}>
                        {loc.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Destination Address</Label>
                <Input
                  value={localTravel.destination_address || ''}
                  onChange={(e) => updateTravel('destination_address', e.target.value)}
                  placeholder="Project site address..."
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Crew Configuration */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Crew</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Craftsmen</Label>
                <Input
                  type="number"
                  min={1}
                  value={localTravel.craftsmen || ''}
                  onChange={(e) => updateTravel('craftsmen', parseInt(e.target.value) || 1)}
                />
              </div>
              <div>
                <Label>Cells</Label>
                <Input
                  type="number"
                  min={1}
                  value={localTravel.cells || ''}
                  onChange={(e) => updateTravel('cells', parseInt(e.target.value) || 1)}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Trip Details */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Schedule</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Number of Trips</Label>
                <Input
                  type="number"
                  min={1}
                  value={localTravel.trips || ''}
                  onChange={(e) => updateTravel('trips', parseInt(e.target.value) || 1)}
                />
              </div>
              <div>
                <Label>Working Site Days</Label>
                <Input
                  type="number"
                  min={1}
                  value={localTravel.working_site_days || ''}
                  onChange={(e) => updateTravel('working_site_days', parseInt(e.target.value) || 1)}
                />
              </div>
              <div>
                <Label>Days Away (Overnight)</Label>
                <Input
                  type="number"
                  min={0}
                  value={localTravel.days_away || ''}
                  onChange={(e) => updateTravel('days_away', parseInt(e.target.value) || 0)}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Options */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Options</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_overnight"
                  checked={localTravel.is_overnight}
                  onCheckedChange={(v) => updateTravel('is_overnight', v)}
                />
                <Label htmlFor="is_overnight">Overnight Stay</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_commuter"
                  checked={localTravel.is_commuter}
                  onCheckedChange={(v) => updateTravel('is_commuter', v)}
                />
                <Label htmlFor="is_commuter">Commuter Project</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_commercial"
                  checked={localTravel.is_commercial_project}
                  onCheckedChange={(v) => updateTravel('is_commercial_project', v)}
                />
                <Label htmlFor="is_commercial">Commercial Project</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_overtime"
                  checked={localTravel.is_overtime}
                  onCheckedChange={(v) => updateTravel('is_overtime', v)}
                />
                <Label htmlFor="is_overtime">Overtime Required</Label>
              </div>
            </div>
          </div>

          <Separator />

          {/* Rates */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Rates</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Mileage Rate ($/mile)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={localTravel.mileage_rate || ''}
                  onChange={(e) => updateTravel('mileage_rate', parseFloat(e.target.value) || DEFAULT_MILEAGE_RATE)}
                />
              </div>
              <div>
                <Label>Per Diem Rate ($/day)</Label>
                <Input
                  type="number"
                  step="1"
                  value={localTravel.per_diem_rate || ''}
                  onChange={(e) => updateTravel('per_diem_rate', parseFloat(e.target.value) || DEFAULT_PER_DIEM)}
                />
              </div>
              <div>
                <Label>Lodging ($/night)</Label>
                <Input
                  type="number"
                  step="1"
                  value={localTravel.lodging || ''}
                  onChange={(e) => updateTravel('lodging', parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Travel Cost Summary
          </CardTitle>
          <CardDescription>Calculated travel costs for this project</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Mileage */}
          <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
            <Car className="h-8 w-8 text-muted-foreground" />
            <div className="flex-1">
              <div className="text-sm text-muted-foreground">Mileage</div>
              <div className="text-lg font-semibold">
                {localTravel.total_mileage.toLocaleString()} miles
              </div>
              <div className="text-sm text-muted-foreground">
                @ {formatCurrency(localTravel.mileage_rate)}/mile
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold">
                {formatCurrency(localTravel.total_mileage * localTravel.mileage_rate)}
              </div>
            </div>
          </div>

          {/* Per Diem */}
          {localTravel.is_overnight && (
            <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
              <Hotel className="h-8 w-8 text-muted-foreground" />
              <div className="flex-1">
                <div className="text-sm text-muted-foreground">Per Diem</div>
                <div className="text-lg font-semibold">
                  {localTravel.craftsmen} people × {localTravel.days_away} days
                </div>
                <div className="text-sm text-muted-foreground">
                  @ {formatCurrency(localTravel.per_diem_rate)}/day
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-semibold">
                  {formatCurrency(localTravel.per_diem_total)}
                </div>
              </div>
            </div>
          )}

          {/* Lodging */}
          {localTravel.is_overnight && localTravel.lodging > 0 && (
            <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
              <Hotel className="h-8 w-8 text-muted-foreground" />
              <div className="flex-1">
                <div className="text-sm text-muted-foreground">Lodging</div>
                <div className="text-lg font-semibold">
                  {Math.ceil(localTravel.craftsmen / 2)} rooms × {localTravel.days_away} nights
                </div>
                <div className="text-sm text-muted-foreground">
                  @ {formatCurrency(localTravel.lodging)}/night
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-semibold">
                  {formatCurrency(
                    Math.ceil(localTravel.craftsmen / 2) *
                      localTravel.days_away *
                      localTravel.lodging
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Travel Labor */}
          <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
            <MapPin className="h-8 w-8 text-muted-foreground" />
            <div className="flex-1">
              <div className="text-sm text-muted-foreground">Travel Labor</div>
              <div className="text-lg font-semibold">
                {localTravel.trips} trips × 4 hrs × {localTravel.craftsmen} people
              </div>
              <div className="text-sm text-muted-foreground">Drive time compensation</div>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold">
                {formatCurrency(localTravel.travel_labor)}
              </div>
            </div>
          </div>

          <Separator />

          {/* Total */}
          <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg">
            <div>
              <div className="text-sm text-muted-foreground">Total Travel Cost</div>
              <div className="text-sm text-muted-foreground">
                Added to all pricing tiers
              </div>
            </div>
            <div className="text-2xl font-bold text-primary">
              {formatCurrency(localTravel.travel_total)}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
