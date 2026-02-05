'use client'

import { useCallback } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { BidSheetMiscItem, BidSheetFinancials } from '@/types/database'
import { calculateMiscItemsTotal, formatCurrency } from '@/lib/calculations/sales-summary'

interface MiscItemsGridProps {
  bidSheetId: string
  items: BidSheetMiscItem[]
  financials: BidSheetFinancials
  onChange: (items: BidSheetMiscItem[]) => void
}

function createEmptyMiscItem(bidSheetId: string, rowNumber: number): BidSheetMiscItem {
  return {
    id: crypto.randomUUID(),
    bid_sheet_id: bidSheetId,
    row_number: rowNumber,
    pct_done: 0,
    qty: 1,
    item: null,
    vendor: null,
    labor_hrs: 0,
    carpentry_hrs: 0,
    material_cost_per_item: 0,
    materials_cost: null,
    price: null,
    calc_mobil_admin: null,
    calc_total: null,
    mblz_hrs: null,
    est_hrs_complete: null,
    value_complete: null,
    is_bond: false,
    is_contingency: false,
    contingency_pct: 0,
    is_coa: false,
    is_permit: false,
    is_engineering: false,
    is_custom_knife: false,
    is_templating: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

function calculateItemTotal(item: BidSheetMiscItem, financials: BidSheetFinancials): number {
  if (item.is_bond || item.is_contingency) return 0

  const qty = item.qty || 1
  const laborCost =
    (item.labor_hrs + item.carpentry_hrs) * financials.hourly_rate * financials.overhead_markup
  const materialCost = item.materials_cost || item.material_cost_per_item * qty

  const subtotal = laborCost + materialCost
  const mobilAdmin = subtotal * (financials.mobilization_pct + financials.admin_pct)
  const itemTotal = (subtotal + mobilAdmin) / (1 - financials.gross_margin)

  return Math.round(itemTotal * qty * 100) / 100
}

export function MiscItemsGrid({ bidSheetId, items, financials, onChange }: MiscItemsGridProps) {
  const addItem = useCallback(() => {
    const newItem = createEmptyMiscItem(bidSheetId, items.length + 1)
    onChange([...items, newItem])
  }, [bidSheetId, items, onChange])

  const addBond = useCallback(() => {
    const bondItem = createEmptyMiscItem(bidSheetId, items.length + 1)
    bondItem.item = 'Performance Bond'
    bondItem.is_bond = true
    bondItem.contingency_pct = 0.02
    onChange([...items, bondItem])
  }, [bidSheetId, items, onChange])

  const addContingency = useCallback(() => {
    const contingencyItem = createEmptyMiscItem(bidSheetId, items.length + 1)
    contingencyItem.item = 'Contingency'
    contingencyItem.is_contingency = true
    contingencyItem.contingency_pct = 0.06
    onChange([...items, contingencyItem])
  }, [bidSheetId, items, onChange])

  const deleteItem = useCallback(
    (index: number) => {
      const updated = items.filter((_, i) => i !== index)
      updated.forEach((item, i) => {
        item.row_number = i + 1
      })
      onChange(updated)
    },
    [items, onChange]
  )

  const updateItem = useCallback(
    (index: number, field: keyof BidSheetMiscItem, value: unknown) => {
      const updated = [...items]
      updated[index] = {
        ...updated[index],
        [field]: value,
        updated_at: new Date().toISOString(),
      }
      onChange(updated)
    },
    [items, onChange]
  )

  // Calculate totals
  const total = calculateMiscItemsTotal(items, financials)
  const regularItems = items.filter((i) => !i.is_bond && !i.is_contingency)
  const bondItem = items.find((i) => i.is_bond)
  const contingencyItem = items.find((i) => i.is_contingency)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Miscellaneous Items</CardTitle>
          <CardDescription>
            {regularItems.length} items | Bond: {bondItem ? 'Yes' : 'No'} | Contingency:{' '}
            {contingencyItem ? 'Yes' : 'No'}
          </CardDescription>
        </div>
        <div className="flex gap-2">
          {!bondItem && (
            <Button variant="outline" onClick={addBond}>
              <Plus className="mr-2 h-4 w-4" />
              Add Bond
            </Button>
          )}
          {!contingencyItem && (
            <Button variant="outline" onClick={addContingency}>
              <Plus className="mr-2 h-4 w-4" />
              Add Contingency
            </Button>
          )}
          <Button onClick={addItem}>
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No miscellaneous items added yet. Click &quot;Add Item&quot; to get started.
          </div>
        ) : (
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">#</TableHead>
                  <TableHead className="w-12">Qty</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead className="text-right">Labor Hrs</TableHead>
                  <TableHead className="text-right">Carp Hrs</TableHead>
                  <TableHead className="text-right">Materials</TableHead>
                  <TableHead className="text-center">Type</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, index) => {
                  const itemTotal = calculateItemTotal(item, financials)
                  const isSpecial = item.is_bond || item.is_contingency

                  return (
                    <TableRow
                      key={item.id}
                      className={isSpecial ? 'bg-muted/30' : undefined}
                    >
                      <TableCell className="font-medium">{item.row_number}</TableCell>
                      <TableCell>
                        {!isSpecial && (
                          <Input
                            type="number"
                            min={1}
                            value={item.qty || ''}
                            onChange={(e) =>
                              updateItem(index, 'qty', parseInt(e.target.value) || 1)
                            }
                            className="w-14 h-8"
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        <Input
                          value={item.item || ''}
                          onChange={(e) => updateItem(index, 'item', e.target.value)}
                          placeholder={isSpecial ? '' : 'Item description...'}
                          className="h-8"
                          disabled={isSpecial}
                        />
                      </TableCell>
                      <TableCell>
                        {!isSpecial && (
                          <Input
                            value={item.vendor || ''}
                            onChange={(e) => updateItem(index, 'vendor', e.target.value)}
                            placeholder="Vendor..."
                            className="h-8"
                          />
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {!isSpecial && (
                          <Input
                            type="number"
                            step="0.5"
                            min={0}
                            value={item.labor_hrs || ''}
                            onChange={(e) =>
                              updateItem(index, 'labor_hrs', parseFloat(e.target.value) || 0)
                            }
                            className="w-16 h-8 text-right"
                          />
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {!isSpecial && (
                          <Input
                            type="number"
                            step="0.5"
                            min={0}
                            value={item.carpentry_hrs || ''}
                            onChange={(e) =>
                              updateItem(index, 'carpentry_hrs', parseFloat(e.target.value) || 0)
                            }
                            className="w-16 h-8 text-right"
                          />
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {!isSpecial ? (
                          <Input
                            type="number"
                            step="0.01"
                            min={0}
                            value={(item.materials_cost ?? item.material_cost_per_item) || ''}
                            onChange={(e) =>
                              updateItem(
                                index,
                                'materials_cost',
                                parseFloat(e.target.value) || null
                              )
                            }
                            className="w-20 h-8 text-right"
                          />
                        ) : (
                          <Input
                            type="number"
                            step="0.01"
                            min={0}
                            max={1}
                            value={item.contingency_pct || ''}
                            onChange={(e) =>
                              updateItem(
                                index,
                                'contingency_pct',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="w-20 h-8 text-right"
                            placeholder="%"
                          />
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {item.is_bond ? (
                          <span className="text-xs text-amber-600 font-medium">BOND</span>
                        ) : item.is_contingency ? (
                          <span className="text-xs text-purple-600 font-medium">CONTING.</span>
                        ) : (
                          <div className="flex items-center justify-center gap-2">
                            <Checkbox
                              id={`is_coa-${item.id}`}
                              checked={item.is_coa}
                              onCheckedChange={(v) => updateItem(index, 'is_coa', v)}
                              title="COA"
                            />
                            <Checkbox
                              id={`is_permit-${item.id}`}
                              checked={item.is_permit}
                              onCheckedChange={(v) => updateItem(index, 'is_permit', v)}
                              title="Permit"
                            />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {isSpecial ? (
                          <span className="text-muted-foreground text-sm">
                            {(item.contingency_pct * 100).toFixed(0)}%
                          </span>
                        ) : (
                          <span className="text-blue-600">{formatCurrency(itemTotal)}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteItem(index)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>

            {/* Item Type Legend */}
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span>COA = Certificate of Appropriateness</span>
              <span>|</span>
              <span>Permit = Building Permit</span>
              <span>|</span>
              <span>Bond/Contingency = % of subtotal</span>
            </div>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground">Miscellaneous Total</div>
                  <div className="text-lg font-bold text-blue-600">{formatCurrency(total)}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
