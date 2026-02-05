'use client'

import { useState, useCallback } from 'react'
import { Plus, Trash2, Copy, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { BidSheetDoor, BidSheetFinancials, TreatmentTier } from '@/types/database'
import { calculateDoorPricing } from '@/lib/calculations/door-pricing'
import { formatCurrency } from '@/lib/calculations/sales-summary'

interface DoorsGridProps {
  bidSheetId: string
  doors: BidSheetDoor[]
  financials: BidSheetFinancials
  onChange: (doors: BidSheetDoor[]) => void
}

const TREATMENT_TIERS: TreatmentTier[] = ['Heritage', 'Standard']

const JAMB_TYPES = ['Restore', 'Build', 'None']

const SLAB_TYPES = ['Restore', 'Build', 'Replace', 'None']

const GLASS_TYPES = [
  'Single Pane',
  'Insulated (IGU)',
  'Laminated',
  'Tempered',
  'Low-E',
  'Restoration',
]

const VARNISH_OPTIONS = ['Spar Varnish', 'Lacquer', 'Oil', 'Paint', 'None']

function createEmptyDoor(bidSheetId: string, rowNumber: number): BidSheetDoor {
  return {
    id: crypto.randomUUID(),
    bid_sheet_id: bidSheetId,
    row_number: rowNumber,
    count: 1,
    description: null,
    treatment: 'Heritage',
    jamb_type: 'Restore',
    slab_type: 'Restore',
    wood_type: 'Accoya',
    curved: false,
    width: null,
    length: null,
    thickness: null,
    num_lites: 0,
    num_panels: 0,
    existing_glass: null,
    final_glass: null,
    glass_sf: null,
    varnish_interior: null,
    varnish_exterior: null,
    remove_jamb: false,
    install_jamb: false,
    trim: null,
    hardware_details: null,
    hardware_link: null,
    hardware_cost: 0,
    weatherstrip: true,
    calc_jamb: null,
    calc_slab: null,
    calc_glass: null,
    calc_install: null,
    calc_trim: null,
    calc_hardware: null,
    calc_ws: null,
    calc_mobil_admin: null,
    calc_total: null,
    calc_jamb_bf: null,
    calc_slab_bf: null,
    calc_lf: null,
    calc_sf: null,
    calc_int_trim_lf: null,
    calc_ext_trim_lf: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

export function DoorsGrid({ bidSheetId, doors, financials, onChange }: DoorsGridProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())

  const toggleRowExpanded = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const addDoor = useCallback(() => {
    const newDoor = createEmptyDoor(bidSheetId, doors.length + 1)
    onChange([...doors, newDoor])
    setExpandedRows((prev) => new Set(Array.from(prev).concat(newDoor.id)))
  }, [bidSheetId, doors, onChange])

  const duplicateDoor = useCallback(
    (index: number) => {
      const source = doors[index]
      const newDoor: BidSheetDoor = {
        ...source,
        id: crypto.randomUUID(),
        row_number: doors.length + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      onChange([...doors, newDoor])
    },
    [doors, onChange]
  )

  const deleteDoor = useCallback(
    (index: number) => {
      const updated = doors.filter((_, i) => i !== index)
      updated.forEach((d, i) => {
        d.row_number = i + 1
      })
      onChange(updated)
    },
    [doors, onChange]
  )

  const updateDoor = useCallback(
    (index: number, field: keyof BidSheetDoor, value: unknown) => {
      const updated = [...doors]
      updated[index] = {
        ...updated[index],
        [field]: value,
        updated_at: new Date().toISOString(),
      }
      onChange(updated)
    },
    [doors, onChange]
  )

  // Calculate totals
  const totals = doors.reduce(
    (acc, door) => {
      const result = calculateDoorPricing(door, financials)
      return {
        total: acc.total + result.total,
        count: acc.count + (door.count || 1),
      }
    },
    { total: 0, count: 0 }
  )

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Doors</CardTitle>
          <CardDescription>
            {doors.length} line items | {totals.count} total doors
          </CardDescription>
        </div>
        <Button onClick={addDoor}>
          <Plus className="mr-2 h-4 w-4" />
          Add Door
        </Button>
      </CardHeader>
      <CardContent>
        {doors.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No doors added yet. Click &quot;Add Door&quot; to get started.
          </div>
        ) : (
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">#</TableHead>
                  <TableHead className="w-12">Qty</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Treatment</TableHead>
                  <TableHead>Size (W x H)</TableHead>
                  <TableHead>Lites</TableHead>
                  <TableHead>Panels</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="w-24"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {doors.map((door, index) => {
                  const isExpanded = expandedRows.has(door.id)
                  const pricing = calculateDoorPricing(door, financials)

                  return (
                    <>
                      <TableRow key={door.id}>
                        <TableCell className="font-medium">{door.row_number}</TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={1}
                            value={door.count}
                            onChange={(e) =>
                              updateDoor(index, 'count', parseInt(e.target.value) || 1)
                            }
                            className="w-14 h-8"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={door.description || ''}
                            onChange={(e) => updateDoor(index, 'description', e.target.value)}
                            placeholder="Door description..."
                            className="h-8"
                          />
                        </TableCell>
                        <TableCell>
                          <Select
                            value={door.treatment || ''}
                            onValueChange={(v) => updateDoor(index, 'treatment', v as TreatmentTier)}
                          >
                            <SelectTrigger className="w-[110px] h-8">
                              <SelectValue placeholder="Treatment" />
                            </SelectTrigger>
                            <SelectContent>
                              {TREATMENT_TIERS.map((t) => (
                                <SelectItem key={t} value={t}>
                                  {t}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={door.width || ''}
                              onChange={(e) =>
                                updateDoor(index, 'width', parseFloat(e.target.value) || null)
                              }
                              placeholder="W"
                              className="w-16 h-8"
                            />
                            <span className="text-muted-foreground">×</span>
                            <Input
                              type="number"
                              value={door.length || ''}
                              onChange={(e) =>
                                updateDoor(index, 'length', parseFloat(e.target.value) || null)
                              }
                              placeholder="H"
                              className="w-16 h-8"
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={door.num_lites || ''}
                            onChange={(e) =>
                              updateDoor(index, 'num_lites', parseInt(e.target.value) || 0)
                            }
                            className="w-14 h-8"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={door.num_panels || ''}
                            onChange={(e) =>
                              updateDoor(index, 'num_panels', parseInt(e.target.value) || 0)
                            }
                            className="w-14 h-8"
                          />
                        </TableCell>
                        <TableCell className="text-right font-mono text-blue-600">
                          {formatCurrency(pricing.total)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleRowExpanded(door.id)}
                            >
                              {isExpanded ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => duplicateDoor(index)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteDoor(index)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>

                      {/* Expanded Detail Row */}
                      {isExpanded && (
                        <TableRow key={`${door.id}-details`} className="bg-muted/30">
                          <TableCell colSpan={9} className="p-4">
                            <div className="grid grid-cols-4 gap-4">
                              {/* Construction */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm">Construction</h4>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <Label className="text-xs">Jamb Type</Label>
                                    <Select
                                      value={door.jamb_type || ''}
                                      onValueChange={(v) => updateDoor(index, 'jamb_type', v)}
                                    >
                                      <SelectTrigger className="h-8">
                                        <SelectValue placeholder="Select" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {JAMB_TYPES.map((t) => (
                                          <SelectItem key={t} value={t}>
                                            {t}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <Label className="text-xs">Slab Type</Label>
                                    <Select
                                      value={door.slab_type || ''}
                                      onValueChange={(v) => updateDoor(index, 'slab_type', v)}
                                    >
                                      <SelectTrigger className="h-8">
                                        <SelectValue placeholder="Select" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {SLAB_TYPES.map((t) => (
                                          <SelectItem key={t} value={t}>
                                            {t}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <Label className="text-xs">Thickness</Label>
                                    <Input
                                      type="number"
                                      step="0.125"
                                      value={door.thickness || ''}
                                      onChange={(e) =>
                                        updateDoor(
                                          index,
                                          'thickness',
                                          parseFloat(e.target.value) || null
                                        )
                                      }
                                      className="h-8"
                                    />
                                  </div>
                                  <div className="flex items-center space-x-2 pt-4">
                                    <Checkbox
                                      id={`curved-${door.id}`}
                                      checked={door.curved}
                                      onCheckedChange={(v) => updateDoor(index, 'curved', v)}
                                    />
                                    <Label htmlFor={`curved-${door.id}`} className="text-xs">
                                      Curved
                                    </Label>
                                  </div>
                                </div>
                              </div>

                              {/* Glass */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm">Glass</h4>
                                <div className="space-y-2">
                                  <div>
                                    <Label className="text-xs">Existing Glass</Label>
                                    <Select
                                      value={door.existing_glass || ''}
                                      onValueChange={(v) => updateDoor(index, 'existing_glass', v)}
                                    >
                                      <SelectTrigger className="h-8">
                                        <SelectValue placeholder="Select" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {GLASS_TYPES.map((t) => (
                                          <SelectItem key={t} value={t}>
                                            {t}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <Label className="text-xs">Final Glass</Label>
                                    <Select
                                      value={door.final_glass || ''}
                                      onValueChange={(v) => updateDoor(index, 'final_glass', v)}
                                    >
                                      <SelectTrigger className="h-8">
                                        <SelectValue placeholder="Select" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {GLASS_TYPES.map((t) => (
                                          <SelectItem key={t} value={t}>
                                            {t}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <Label className="text-xs">Glass SF</Label>
                                    <Input
                                      type="number"
                                      step="0.1"
                                      value={door.glass_sf || ''}
                                      onChange={(e) =>
                                        updateDoor(
                                          index,
                                          'glass_sf',
                                          parseFloat(e.target.value) || null
                                        )
                                      }
                                      className="h-8"
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Finish */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm">Finish</h4>
                                <div className="space-y-2">
                                  <div>
                                    <Label className="text-xs">Interior Varnish</Label>
                                    <Select
                                      value={door.varnish_interior || ''}
                                      onValueChange={(v) => updateDoor(index, 'varnish_interior', v)}
                                    >
                                      <SelectTrigger className="h-8">
                                        <SelectValue placeholder="Select" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {VARNISH_OPTIONS.map((t) => (
                                          <SelectItem key={t} value={t}>
                                            {t}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <Label className="text-xs">Exterior Varnish</Label>
                                    <Select
                                      value={door.varnish_exterior || ''}
                                      onValueChange={(v) => updateDoor(index, 'varnish_exterior', v)}
                                    >
                                      <SelectTrigger className="h-8">
                                        <SelectValue placeholder="Select" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {VARNISH_OPTIONS.map((t) => (
                                          <SelectItem key={t} value={t}>
                                            {t}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <Label className="text-xs">Trim</Label>
                                    <Input
                                      value={door.trim || ''}
                                      onChange={(e) => updateDoor(index, 'trim', e.target.value)}
                                      className="h-8"
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Options */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm">Options</h4>
                                <div className="space-y-2">
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`remove_jamb-${door.id}`}
                                      checked={door.remove_jamb}
                                      onCheckedChange={(v) => updateDoor(index, 'remove_jamb', v)}
                                    />
                                    <Label htmlFor={`remove_jamb-${door.id}`} className="text-xs">
                                      Remove Jamb
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`install_jamb-${door.id}`}
                                      checked={door.install_jamb}
                                      onCheckedChange={(v) => updateDoor(index, 'install_jamb', v)}
                                    />
                                    <Label htmlFor={`install_jamb-${door.id}`} className="text-xs">
                                      Install Jamb
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`weatherstrip-${door.id}`}
                                      checked={door.weatherstrip}
                                      onCheckedChange={(v) => updateDoor(index, 'weatherstrip', v)}
                                    />
                                    <Label htmlFor={`weatherstrip-${door.id}`} className="text-xs">
                                      Weatherstrip
                                    </Label>
                                  </div>
                                </div>
                                <div className="pt-2">
                                  <Label className="text-xs">Hardware Cost</Label>
                                  <Input
                                    type="number"
                                    step="0.01"
                                    value={door.hardware_cost || ''}
                                    onChange={(e) =>
                                      updateDoor(
                                        index,
                                        'hardware_cost',
                                        parseFloat(e.target.value) || 0
                                      )
                                    }
                                    className="h-8"
                                  />
                                </div>
                                <div>
                                  <Label className="text-xs">Hardware Details</Label>
                                  <Input
                                    value={door.hardware_details || ''}
                                    onChange={(e) =>
                                      updateDoor(index, 'hardware_details', e.target.value)
                                    }
                                    className="h-8"
                                  />
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  )
                })}
              </TableBody>
            </Table>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Total (Heritage Tier)</div>
                  <div className="text-lg font-bold text-blue-600">
                    {formatCurrency(totals.total)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
