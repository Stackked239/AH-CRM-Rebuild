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
import type { BidSheetShutter, BidSheetFinancials, ShutterStyle } from '@/types/database'
import { calculateShutterPricing } from '@/lib/calculations/shutter-pricing'
import { formatCurrency } from '@/lib/calculations/sales-summary'

interface ShuttersGridProps {
  bidSheetId: string
  shutters: BidSheetShutter[]
  financials: BidSheetFinancials
  onChange: (shutters: BidSheetShutter[]) => void
}

const SHUTTER_STYLES: ShutterStyle[] = ['Louvered', 'Board & Batten', 'Raised Panel', 'Shaker']

const WOOD_TYPES = ['Accoya', 'Spanish Cedar', 'Mahogany', 'White Oak', 'Pine', 'Poplar']

function createEmptyShutter(bidSheetId: string, rowNumber: number): BidSheetShutter {
  return {
    id: crypto.randomUUID(),
    bid_sheet_id: bidSheetId,
    row_number: rowNumber,
    description: null,
    room: null,
    style: 'Louvered',
    floor: null,
    install: true,
    width: null,
    length: null,
    thickness: 1.25,
    wood_type: 'Accoya',
    num_shutters: 2,
    num_panels_per_shutter: 1,
    curved: false,
    primed: true,
    painted: false,
    hardware_details: null,
    hardware_link: null,
    hardware_cost: 0,
    calc_shutters: null,
    calc_installation: null,
    calc_hardware: null,
    calc_mobil_admin: null,
    calc_total: null,
    calc_bf: null,
    calc_sf: null,
    calc_materials: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

export function ShuttersGrid({ bidSheetId, shutters, financials, onChange }: ShuttersGridProps) {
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

  const addShutter = useCallback(() => {
    const newShutter = createEmptyShutter(bidSheetId, shutters.length + 1)
    onChange([...shutters, newShutter])
    setExpandedRows((prev) => new Set(Array.from(prev).concat(newShutter.id)))
  }, [bidSheetId, shutters, onChange])

  const duplicateShutter = useCallback(
    (index: number) => {
      const source = shutters[index]
      const newShutter: BidSheetShutter = {
        ...source,
        id: crypto.randomUUID(),
        row_number: shutters.length + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      onChange([...shutters, newShutter])
    },
    [shutters, onChange]
  )

  const deleteShutter = useCallback(
    (index: number) => {
      const updated = shutters.filter((_, i) => i !== index)
      updated.forEach((s, i) => {
        s.row_number = i + 1
      })
      onChange(updated)
    },
    [shutters, onChange]
  )

  const updateShutter = useCallback(
    (index: number, field: keyof BidSheetShutter, value: unknown) => {
      const updated = [...shutters]
      updated[index] = {
        ...updated[index],
        [field]: value,
        updated_at: new Date().toISOString(),
      }
      onChange(updated)
    },
    [shutters, onChange]
  )

  // Calculate totals
  const totals = shutters.reduce(
    (acc, shutter) => {
      const result = calculateShutterPricing(shutter, financials)
      return {
        total: acc.total + result.total,
        count: acc.count + (shutter.num_shutters || 1),
        sf: acc.sf + result.sf,
        bf: acc.bf + result.bf,
      }
    },
    { total: 0, count: 0, sf: 0, bf: 0 }
  )

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Shutters</CardTitle>
          <CardDescription>
            {shutters.length} line items | {totals.count} total shutters | {totals.sf.toFixed(1)} SF
          </CardDescription>
        </div>
        <Button onClick={addShutter}>
          <Plus className="mr-2 h-4 w-4" />
          Add Shutter
        </Button>
      </CardHeader>
      <CardContent>
        {shutters.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No shutters added yet. Click &quot;Add Shutter&quot; to get started.
          </div>
        ) : (
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">#</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Style</TableHead>
                  <TableHead>Size (W x H)</TableHead>
                  <TableHead># Shutters</TableHead>
                  <TableHead>Panels</TableHead>
                  <TableHead>SF</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="w-24"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shutters.map((shutter, index) => {
                  const isExpanded = expandedRows.has(shutter.id)
                  const pricing = calculateShutterPricing(shutter, financials)

                  return (
                    <>
                      <TableRow key={shutter.id}>
                        <TableCell className="font-medium">{shutter.row_number}</TableCell>
                        <TableCell>
                          <Input
                            value={shutter.description || ''}
                            onChange={(e) => updateShutter(index, 'description', e.target.value)}
                            placeholder="Shutter description..."
                            className="h-8"
                          />
                        </TableCell>
                        <TableCell>
                          <Select
                            value={shutter.style || ''}
                            onValueChange={(v) => updateShutter(index, 'style', v as ShutterStyle)}
                          >
                            <SelectTrigger className="w-[140px] h-8">
                              <SelectValue placeholder="Style" />
                            </SelectTrigger>
                            <SelectContent>
                              {SHUTTER_STYLES.map((s) => (
                                <SelectItem key={s} value={s}>
                                  {s}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={shutter.width || ''}
                              onChange={(e) =>
                                updateShutter(index, 'width', parseFloat(e.target.value) || null)
                              }
                              placeholder="W"
                              className="w-16 h-8"
                            />
                            <span className="text-muted-foreground">×</span>
                            <Input
                              type="number"
                              value={shutter.length || ''}
                              onChange={(e) =>
                                updateShutter(index, 'length', parseFloat(e.target.value) || null)
                              }
                              placeholder="H"
                              className="w-16 h-8"
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={1}
                            value={shutter.num_shutters || ''}
                            onChange={(e) =>
                              updateShutter(index, 'num_shutters', parseInt(e.target.value) || 1)
                            }
                            className="w-14 h-8"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={1}
                            value={shutter.num_panels_per_shutter || ''}
                            onChange={(e) =>
                              updateShutter(
                                index,
                                'num_panels_per_shutter',
                                parseInt(e.target.value) || 1
                              )
                            }
                            className="w-14 h-8"
                          />
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {pricing.sf.toFixed(1)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-blue-600">
                          {formatCurrency(pricing.total)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleRowExpanded(shutter.id)}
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
                              onClick={() => duplicateShutter(index)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteShutter(index)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>

                      {/* Expanded Detail Row */}
                      {isExpanded && (
                        <TableRow key={`${shutter.id}-details`} className="bg-muted/30">
                          <TableCell colSpan={9} className="p-4">
                            <div className="grid grid-cols-4 gap-4">
                              {/* Location */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm">Location</h4>
                                <div className="space-y-2">
                                  <div>
                                    <Label className="text-xs">Room</Label>
                                    <Input
                                      value={shutter.room || ''}
                                      onChange={(e) =>
                                        updateShutter(index, 'room', e.target.value)
                                      }
                                      className="h-8"
                                    />
                                  </div>
                                  <div>
                                    <Label className="text-xs">Floor</Label>
                                    <Input
                                      value={shutter.floor || ''}
                                      onChange={(e) =>
                                        updateShutter(index, 'floor', e.target.value)
                                      }
                                      className="h-8"
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Construction */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm">Construction</h4>
                                <div className="space-y-2">
                                  <div>
                                    <Label className="text-xs">Wood Type</Label>
                                    <Select
                                      value={shutter.wood_type || ''}
                                      onValueChange={(v) => updateShutter(index, 'wood_type', v)}
                                    >
                                      <SelectTrigger className="h-8">
                                        <SelectValue placeholder="Select" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {WOOD_TYPES.map((t) => (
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
                                      value={shutter.thickness || ''}
                                      onChange={(e) =>
                                        updateShutter(
                                          index,
                                          'thickness',
                                          parseFloat(e.target.value) || null
                                        )
                                      }
                                      className="h-8"
                                    />
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`curved-${shutter.id}`}
                                      checked={shutter.curved}
                                      onCheckedChange={(v) => updateShutter(index, 'curved', v)}
                                    />
                                    <Label htmlFor={`curved-${shutter.id}`} className="text-xs">
                                      Curved (+50% labor)
                                    </Label>
                                  </div>
                                </div>
                              </div>

                              {/* Finish */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm">Finish</h4>
                                <div className="space-y-2">
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`primed-${shutter.id}`}
                                      checked={shutter.primed}
                                      onCheckedChange={(v) => updateShutter(index, 'primed', v)}
                                    />
                                    <Label htmlFor={`primed-${shutter.id}`} className="text-xs">
                                      Primed
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`painted-${shutter.id}`}
                                      checked={shutter.painted}
                                      onCheckedChange={(v) => updateShutter(index, 'painted', v)}
                                    />
                                    <Label htmlFor={`painted-${shutter.id}`} className="text-xs">
                                      Painted
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`install-${shutter.id}`}
                                      checked={shutter.install}
                                      onCheckedChange={(v) => updateShutter(index, 'install', v)}
                                    />
                                    <Label htmlFor={`install-${shutter.id}`} className="text-xs">
                                      Install
                                    </Label>
                                  </div>
                                </div>
                              </div>

                              {/* Hardware */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm">Hardware</h4>
                                <div className="space-y-2">
                                  <div>
                                    <Label className="text-xs">Hardware Cost</Label>
                                    <Input
                                      type="number"
                                      step="0.01"
                                      value={shutter.hardware_cost || ''}
                                      onChange={(e) =>
                                        updateShutter(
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
                                      value={shutter.hardware_details || ''}
                                      onChange={(e) =>
                                        updateShutter(index, 'hardware_details', e.target.value)
                                      }
                                      className="h-8"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Cost Breakdown */}
                            <div className="mt-4 pt-4 border-t">
                              <h4 className="font-semibold text-sm mb-2">Cost Breakdown</h4>
                              <div className="grid grid-cols-6 gap-4 text-sm">
                                <div>
                                  <div className="text-muted-foreground">Build</div>
                                  <div>{formatCurrency(pricing.build_cost)}</div>
                                </div>
                                <div>
                                  <div className="text-muted-foreground">Panels</div>
                                  <div>{formatCurrency(pricing.panel_cost)}</div>
                                </div>
                                <div>
                                  <div className="text-muted-foreground">Prime</div>
                                  <div>{formatCurrency(pricing.prime_cost)}</div>
                                </div>
                                <div>
                                  <div className="text-muted-foreground">Paint</div>
                                  <div>{formatCurrency(pricing.paint_cost)}</div>
                                </div>
                                <div>
                                  <div className="text-muted-foreground">Install</div>
                                  <div>{formatCurrency(pricing.install_cost)}</div>
                                </div>
                                <div>
                                  <div className="text-muted-foreground">Materials</div>
                                  <div>{formatCurrency(pricing.material_cost)}</div>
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
                  <div className="text-sm text-muted-foreground">Shutters Total</div>
                  <div className="text-lg font-bold text-blue-600">
                    {formatCurrency(totals.total)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {totals.bf.toFixed(1)} BF | {totals.sf.toFixed(1)} SF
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
