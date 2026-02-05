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
import type { BidSheetWindow, BidSheetFinancials, TreatmentTier } from '@/types/database'
import { calculateWindowPricing } from '@/lib/calculations/window-pricing'
import { formatCurrency } from '@/lib/calculations/sales-summary'

interface WindowsGridProps {
  bidSheetId: string
  windows: BidSheetWindow[]
  financials: BidSheetFinancials
  onChange: (windows: BidSheetWindow[]) => void
}

const WINDOW_STYLES = [
  'Double Hung',
  'Single Hung',
  'Casement',
  'Awning',
  'Fixed',
  'Hopper',
  'Sliding',
  'Picture',
  'Bay/Bow',
  'Custom',
]

const WINDOW_TYPES = ['Standard', 'Historic', 'Storm']

const TREATMENT_TIERS: TreatmentTier[] = ['Prestige', 'Heritage', 'Standard', 'Steel']

const JAMB_TYPES = ['Restore', 'Build', 'None']

const SASH_TYPES = ['Restore', 'Build', 'Replace', 'None']

const GLASS_TYPES = [
  'Single Pane',
  'Insulated (IGU)',
  'Laminated',
  'Tempered',
  'Low-E',
  'Restoration',
]

function createEmptyWindow(bidSheetId: string, rowNumber: number): BidSheetWindow {
  return {
    id: crypto.randomUUID(),
    bid_sheet_id: bidSheetId,
    row_number: rowNumber,
    count: 1,
    description: null,
    style: null,
    type: null,
    balances: null,
    treatment: 'Heritage',
    room: null,
    floor: null,
    window_number: null,
    elevation: null,
    width: null,
    length: null,
    top_lites: null,
    left_lites: null,
    bot_lites: null,
    right_lites: null,
    total_lites: null,
    sash_thickness: 1.375,
    jamb_type: 'Restore',
    sash_type: 'Restore',
    curved: false,
    wood_type: 'Accoya',
    remove_jamb: false,
    install_jamb: false,
    trim: null,
    existing_glass: null,
    final_glass: null,
    varnish_sash: null,
    varnish_jamb: null,
    hardware_details: null,
    hardware_link: null,
    hardware_cost: 0,
    sill_replace: false,
    sub_sill_replace: false,
    weatherstrip: true,
    austin_care_plus: false,
    austin_shield_storm: null,
    storm_glass: null,
    screen: null,
    screen_door: null,
    screen_install: false,
    screening_type: null,
    storm_screen_thickness: null,
    price_prestige: null,
    price_heritage: null,
    price_standard: null,
    price_steel: null,
    // Calculated fields
    calc_mobilization_admin: null,
    calc_ws: null,
    calc_install: null,
    calc_trim: null,
    calc_sill: null,
    calc_hardware: null,
    calc_storm: null,
    calc_screen: null,
    calc_care_plus: null,
    calc_total: null,
    calc_lf: null,
    calc_sf: null,
    calc_ui_plus: null,
    calc_glass_sf: null,
    calc_storm_glass: null,
    calc_sash_bf: null,
    calc_jamb_bf: null,
    calc_screen_bf: null,
    calc_int_trim_lf: null,
    calc_ext_trim_lf: null,
    calc_austin_care: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

export function WindowsGrid({ bidSheetId, windows, financials, onChange }: WindowsGridProps) {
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

  const addWindow = useCallback(() => {
    const newWindow = createEmptyWindow(bidSheetId, windows.length + 1)
    onChange([...windows, newWindow])
    setExpandedRows((prev) => new Set(Array.from(prev).concat(newWindow.id)))
  }, [bidSheetId, windows, onChange])

  const duplicateWindow = useCallback(
    (index: number) => {
      const source = windows[index]
      const newWindow: BidSheetWindow = {
        ...source,
        id: crypto.randomUUID(),
        row_number: windows.length + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      onChange([...windows, newWindow])
    },
    [windows, onChange]
  )

  const deleteWindow = useCallback(
    (index: number) => {
      const updated = windows.filter((_, i) => i !== index)
      // Renumber
      updated.forEach((w, i) => {
        w.row_number = i + 1
      })
      onChange(updated)
    },
    [windows, onChange]
  )

  const updateWindow = useCallback(
    (index: number, field: keyof BidSheetWindow, value: unknown) => {
      const updated = [...windows]
      updated[index] = {
        ...updated[index],
        [field]: value,
        updated_at: new Date().toISOString(),
      }
      onChange(updated)
    },
    [windows, onChange]
  )

  // Calculate totals
  const totals = windows.reduce(
    (acc, window) => {
      const result = calculateWindowPricing(window, financials)
      return {
        prestige: acc.prestige + result.price_prestige,
        heritage: acc.heritage + result.price_heritage,
        standard: acc.standard + result.price_standard,
        steel: acc.steel + result.price_steel,
        count: acc.count + (window.count || 1),
      }
    },
    { prestige: 0, heritage: 0, standard: 0, steel: 0, count: 0 }
  )

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Windows</CardTitle>
          <CardDescription>
            {windows.length} line items | {totals.count} total windows
          </CardDescription>
        </div>
        <Button onClick={addWindow}>
          <Plus className="mr-2 h-4 w-4" />
          Add Window
        </Button>
      </CardHeader>
      <CardContent>
        {windows.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No windows added yet. Click &quot;Add Window&quot; to get started.
          </div>
        ) : (
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">#</TableHead>
                  <TableHead className="w-12">Qty</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Style</TableHead>
                  <TableHead>Treatment</TableHead>
                  <TableHead>Size (W x H)</TableHead>
                  <TableHead>Lites</TableHead>
                  <TableHead className="text-right">Prestige</TableHead>
                  <TableHead className="text-right">Heritage</TableHead>
                  <TableHead className="text-right">Standard</TableHead>
                  <TableHead className="w-24"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {windows.map((window, index) => {
                  const isExpanded = expandedRows.has(window.id)
                  const pricing = calculateWindowPricing(window, financials)

                  return (
                    <>
                      <TableRow key={window.id}>
                        <TableCell className="font-medium">{window.row_number}</TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={1}
                            value={window.count}
                            onChange={(e) =>
                              updateWindow(index, 'count', parseInt(e.target.value) || 1)
                            }
                            className="w-14 h-8"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={window.description || ''}
                            onChange={(e) => updateWindow(index, 'description', e.target.value)}
                            placeholder="Window description..."
                            className="h-8"
                          />
                        </TableCell>
                        <TableCell>
                          <Select
                            value={window.style || ''}
                            onValueChange={(v) => updateWindow(index, 'style', v)}
                          >
                            <SelectTrigger className="w-[130px] h-8">
                              <SelectValue placeholder="Style" />
                            </SelectTrigger>
                            <SelectContent>
                              {WINDOW_STYLES.map((s) => (
                                <SelectItem key={s} value={s}>
                                  {s}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={window.treatment || ''}
                            onValueChange={(v) =>
                              updateWindow(index, 'treatment', v as TreatmentTier)
                            }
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
                              value={window.width || ''}
                              onChange={(e) =>
                                updateWindow(index, 'width', parseFloat(e.target.value) || null)
                              }
                              placeholder="W"
                              className="w-16 h-8"
                            />
                            <span className="text-muted-foreground">×</span>
                            <Input
                              type="number"
                              value={window.length || ''}
                              onChange={(e) =>
                                updateWindow(index, 'length', parseFloat(e.target.value) || null)
                              }
                              placeholder="H"
                              className="w-16 h-8"
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={window.total_lites || ''}
                            onChange={(e) =>
                              updateWindow(index, 'total_lites', parseInt(e.target.value) || null)
                            }
                            placeholder="Lites"
                            className="w-14 h-8"
                          />
                        </TableCell>
                        <TableCell className="text-right font-mono text-emerald-600">
                          {formatCurrency(pricing.price_prestige)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-blue-600">
                          {formatCurrency(pricing.price_heritage)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-amber-600">
                          {formatCurrency(pricing.price_standard)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleRowExpanded(window.id)}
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
                              onClick={() => duplicateWindow(index)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteWindow(index)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>

                      {/* Expanded Detail Row */}
                      {isExpanded && (
                        <TableRow key={`${window.id}-details`} className="bg-muted/30">
                          <TableCell colSpan={11} className="p-4">
                            <div className="grid grid-cols-4 gap-4">
                              {/* Location */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm">Location</h4>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <Label className="text-xs">Room</Label>
                                    <Input
                                      value={window.room || ''}
                                      onChange={(e) => updateWindow(index, 'room', e.target.value)}
                                      className="h-8"
                                    />
                                  </div>
                                  <div>
                                    <Label className="text-xs">Floor</Label>
                                    <Input
                                      value={window.floor || ''}
                                      onChange={(e) => updateWindow(index, 'floor', e.target.value)}
                                      className="h-8"
                                    />
                                  </div>
                                  <div>
                                    <Label className="text-xs">Window #</Label>
                                    <Input
                                      value={window.window_number || ''}
                                      onChange={(e) =>
                                        updateWindow(index, 'window_number', e.target.value)
                                      }
                                      className="h-8"
                                    />
                                  </div>
                                  <div>
                                    <Label className="text-xs">Elevation</Label>
                                    <Input
                                      value={window.elevation || ''}
                                      onChange={(e) =>
                                        updateWindow(index, 'elevation', e.target.value)
                                      }
                                      className="h-8"
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Construction */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm">Construction</h4>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <Label className="text-xs">Jamb Type</Label>
                                    <Select
                                      value={window.jamb_type || ''}
                                      onValueChange={(v) => updateWindow(index, 'jamb_type', v)}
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
                                    <Label className="text-xs">Sash Type</Label>
                                    <Select
                                      value={window.sash_type || ''}
                                      onValueChange={(v) => updateWindow(index, 'sash_type', v)}
                                    >
                                      <SelectTrigger className="h-8">
                                        <SelectValue placeholder="Select" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {SASH_TYPES.map((t) => (
                                          <SelectItem key={t} value={t}>
                                            {t}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <Label className="text-xs">Sash Thickness</Label>
                                    <Input
                                      type="number"
                                      step="0.125"
                                      value={window.sash_thickness || ''}
                                      onChange={(e) =>
                                        updateWindow(
                                          index,
                                          'sash_thickness',
                                          parseFloat(e.target.value) || null
                                        )
                                      }
                                      className="h-8"
                                    />
                                  </div>
                                  <div className="flex items-center space-x-2 pt-4">
                                    <Checkbox
                                      id={`curved-${window.id}`}
                                      checked={window.curved}
                                      onCheckedChange={(v) => updateWindow(index, 'curved', v)}
                                    />
                                    <Label htmlFor={`curved-${window.id}`} className="text-xs">
                                      Curved
                                    </Label>
                                  </div>
                                </div>
                              </div>

                              {/* Glass */}
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm">Glass</h4>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <Label className="text-xs">Existing Glass</Label>
                                    <Select
                                      value={window.existing_glass || ''}
                                      onValueChange={(v) =>
                                        updateWindow(index, 'existing_glass', v)
                                      }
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
                                      value={window.final_glass || ''}
                                      onValueChange={(v) => updateWindow(index, 'final_glass', v)}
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
                                </div>
                                <div className="grid grid-cols-4 gap-2 pt-2">
                                  <div>
                                    <Label className="text-xs">Top</Label>
                                    <Input
                                      type="number"
                                      value={window.top_lites || ''}
                                      onChange={(e) =>
                                        updateWindow(
                                          index,
                                          'top_lites',
                                          parseInt(e.target.value) || null
                                        )
                                      }
                                      className="h-8"
                                    />
                                  </div>
                                  <div>
                                    <Label className="text-xs">Bottom</Label>
                                    <Input
                                      type="number"
                                      value={window.bot_lites || ''}
                                      onChange={(e) =>
                                        updateWindow(
                                          index,
                                          'bot_lites',
                                          parseInt(e.target.value) || null
                                        )
                                      }
                                      className="h-8"
                                    />
                                  </div>
                                  <div>
                                    <Label className="text-xs">Left</Label>
                                    <Input
                                      type="number"
                                      value={window.left_lites || ''}
                                      onChange={(e) =>
                                        updateWindow(
                                          index,
                                          'left_lites',
                                          parseInt(e.target.value) || null
                                        )
                                      }
                                      className="h-8"
                                    />
                                  </div>
                                  <div>
                                    <Label className="text-xs">Right</Label>
                                    <Input
                                      type="number"
                                      value={window.right_lites || ''}
                                      onChange={(e) =>
                                        updateWindow(
                                          index,
                                          'right_lites',
                                          parseInt(e.target.value) || null
                                        )
                                      }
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
                                      id={`remove_jamb-${window.id}`}
                                      checked={window.remove_jamb}
                                      onCheckedChange={(v) => updateWindow(index, 'remove_jamb', v)}
                                    />
                                    <Label
                                      htmlFor={`remove_jamb-${window.id}`}
                                      className="text-xs"
                                    >
                                      Remove Jamb
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`install_jamb-${window.id}`}
                                      checked={window.install_jamb}
                                      onCheckedChange={(v) =>
                                        updateWindow(index, 'install_jamb', v)
                                      }
                                    />
                                    <Label
                                      htmlFor={`install_jamb-${window.id}`}
                                      className="text-xs"
                                    >
                                      Install Jamb
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`sill_replace-${window.id}`}
                                      checked={window.sill_replace}
                                      onCheckedChange={(v) =>
                                        updateWindow(index, 'sill_replace', v)
                                      }
                                    />
                                    <Label
                                      htmlFor={`sill_replace-${window.id}`}
                                      className="text-xs"
                                    >
                                      Replace Sill
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`weatherstrip-${window.id}`}
                                      checked={window.weatherstrip}
                                      onCheckedChange={(v) =>
                                        updateWindow(index, 'weatherstrip', v)
                                      }
                                    />
                                    <Label
                                      htmlFor={`weatherstrip-${window.id}`}
                                      className="text-xs"
                                    >
                                      Weatherstrip
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`austin_care_plus-${window.id}`}
                                      checked={window.austin_care_plus}
                                      onCheckedChange={(v) =>
                                        updateWindow(index, 'austin_care_plus', v)
                                      }
                                    />
                                    <Label
                                      htmlFor={`austin_care_plus-${window.id}`}
                                      className="text-xs"
                                    >
                                      Austin Care+ (1yr)
                                    </Label>
                                  </div>
                                </div>
                                <div className="pt-2">
                                  <Label className="text-xs">Hardware Cost</Label>
                                  <Input
                                    type="number"
                                    step="0.01"
                                    value={window.hardware_cost || ''}
                                    onChange={(e) =>
                                      updateWindow(
                                        index,
                                        'hardware_cost',
                                        parseFloat(e.target.value) || 0
                                      )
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
              <div className="grid grid-cols-4 gap-4 p-4 bg-muted rounded-lg">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Prestige</div>
                  <div className="text-lg font-bold text-emerald-600">
                    {formatCurrency(totals.prestige)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Heritage</div>
                  <div className="text-lg font-bold text-blue-600">
                    {formatCurrency(totals.heritage)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Standard</div>
                  <div className="text-lg font-bold text-amber-600">
                    {formatCurrency(totals.standard)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Steel</div>
                  <div className="text-lg font-bold text-slate-600">
                    {formatCurrency(totals.steel)}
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
