'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import { Plus, Trash2, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from '@/components/ui/table'
import type { JobMaterial, MaterialCategory } from '@/types/database'
import { formatCurrency } from '@/lib/calculations/sales-summary'

// Local material type for state management
export interface MaterialLineItem {
  id: string
  job_material_id: string
  job_material: JobMaterial
  quantity: number
  unit_cost_override: number | null
  notes: string | null
  row_number: number
}

interface JobMaterialsTabProps {
  bidSheetId: string
  materials: MaterialLineItem[]
  availableMaterials: JobMaterial[]
  onChange: (materials: MaterialLineItem[]) => void
}

const CATEGORY_LABELS: Record<MaterialCategory, string> = {
  LUMBER: 'Lumber',
  MILLWORK: 'Millwork',
  SIDING: 'Siding',
  WEATHERSTRIPPING: 'Weatherstripping',
  'SHEET GOODS': 'Sheet Goods',
  SCREENING: 'Screening',
  GLASS: 'Glass',
}

const CATEGORY_ORDER: MaterialCategory[] = [
  'LUMBER',
  'MILLWORK',
  'GLASS',
  'WEATHERSTRIPPING',
  'SCREENING',
  'SHEET GOODS',
  'SIDING',
]

function groupMaterialsByCategory(
  materials: JobMaterial[]
): Record<MaterialCategory, JobMaterial[]> {
  const grouped = materials.reduce(
    (acc, material) => {
      if (!acc[material.category]) {
        acc[material.category] = []
      }
      acc[material.category].push(material)
      return acc
    },
    {} as Record<MaterialCategory, JobMaterial[]>
  )

  return grouped
}

export function JobMaterialsTab({
  bidSheetId,
  materials,
  availableMaterials,
  onChange,
}: JobMaterialsTabProps) {
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('')

  // Group available materials by category
  const groupedMaterials = useMemo(
    () => groupMaterialsByCategory(availableMaterials),
    [availableMaterials]
  )

  // Calculate line total
  const calculateLineTotal = useCallback(
    (material: MaterialLineItem): number => {
      const unitCost = material.unit_cost_override ?? material.job_material.unit_cost
      return material.quantity * unitCost
    },
    []
  )

  // Calculate grand total
  const grandTotal = useMemo(() => {
    return materials.reduce((total, material) => total + calculateLineTotal(material), 0)
  }, [materials, calculateLineTotal])

  // Add a new material
  const addMaterial = useCallback(() => {
    if (!selectedMaterialId) return

    const jobMaterial = availableMaterials.find((m) => m.id === selectedMaterialId)
    if (!jobMaterial) return

    // Check if material already exists
    const existingMaterial = materials.find((m) => m.job_material_id === selectedMaterialId)
    if (existingMaterial) {
      // Increment quantity instead of adding duplicate
      const updated = materials.map((m) =>
        m.id === existingMaterial.id
          ? { ...m, quantity: m.quantity + 1 }
          : m
      )
      onChange(updated)
      setSelectedMaterialId('')
      return
    }

    const newMaterial: MaterialLineItem = {
      id: crypto.randomUUID(),
      job_material_id: selectedMaterialId,
      job_material: jobMaterial,
      quantity: jobMaterial.min_quantity || 1,
      unit_cost_override: null,
      notes: null,
      row_number: materials.length + 1,
    }

    onChange([...materials, newMaterial])
    setSelectedMaterialId('')
  }, [selectedMaterialId, availableMaterials, materials, onChange])

  // Update material quantity
  const updateQuantity = useCallback(
    (id: string, quantity: number) => {
      const updated = materials.map((m) =>
        m.id === id ? { ...m, quantity: Math.max(0, quantity) } : m
      )
      onChange(updated)
    },
    [materials, onChange]
  )

  // Update unit cost override
  const updateUnitCostOverride = useCallback(
    (id: string, costStr: string) => {
      const cost = costStr === '' ? null : parseFloat(costStr)
      const updated = materials.map((m) =>
        m.id === id ? { ...m, unit_cost_override: cost } : m
      )
      onChange(updated)
    },
    [materials, onChange]
  )

  // Update notes
  const updateNotes = useCallback(
    (id: string, notes: string) => {
      const updated = materials.map((m) =>
        m.id === id ? { ...m, notes: notes || null } : m
      )
      onChange(updated)
    },
    [materials, onChange]
  )

  // Remove material
  const removeMaterial = useCallback(
    (id: string) => {
      const updated = materials.filter((m) => m.id !== id)
      // Renumber
      updated.forEach((m, i) => {
        m.row_number = i + 1
      })
      onChange(updated)
    },
    [materials, onChange]
  )

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Job Materials
          </CardTitle>
          <CardDescription>
            {materials.length} materials | Total: {formatCurrency(grandTotal)}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add Material Section */}
        <div className="flex items-end gap-4 p-4 bg-muted/50 rounded-lg">
          <div className="flex-1 space-y-2">
            <Label htmlFor="material-select">Add Material</Label>
            <Select value={selectedMaterialId} onValueChange={setSelectedMaterialId}>
              <SelectTrigger id="material-select" className="w-full">
                <SelectValue placeholder="Select a material to add..." />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_ORDER.map((category) => {
                  const categoryMaterials = groupedMaterials[category]
                  if (!categoryMaterials || categoryMaterials.length === 0) return null

                  return (
                    <SelectGroup key={category}>
                      <SelectLabel className="font-semibold text-primary">
                        {CATEGORY_LABELS[category]}
                      </SelectLabel>
                      {categoryMaterials.map((material) => (
                        <SelectItem key={material.id} value={material.id}>
                          <div className="flex items-center justify-between gap-4 w-full">
                            <span>{material.item_name}</span>
                            <span className="text-muted-foreground text-xs">
                              {formatCurrency(material.unit_cost)}/{material.unit}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  )
                })}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={addMaterial} disabled={!selectedMaterialId}>
            <Plus className="mr-2 h-4 w-4" />
            Add
          </Button>
        </div>

        {/* Materials Table */}
        {materials.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
            <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No materials added yet</p>
            <p className="text-sm">
              Select a material from the dropdown above to get started.
            </p>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-10">#</TableHead>
                  <TableHead>Material</TableHead>
                  <TableHead className="w-28">Category</TableHead>
                  <TableHead className="w-20 text-center">Unit</TableHead>
                  <TableHead className="w-28 text-right">Unit Cost</TableHead>
                  <TableHead className="w-24 text-center">Quantity</TableHead>
                  <TableHead className="w-32 text-right">Line Total</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {materials.map((material) => {
                  const effectiveCost =
                    material.unit_cost_override ?? material.job_material.unit_cost
                  const lineTotal = calculateLineTotal(material)

                  return (
                    <TableRow key={material.id}>
                      <TableCell className="font-medium text-muted-foreground">
                        {material.row_number}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{material.job_material.item_name}</div>
                          {material.job_material.subcategory && (
                            <div className="text-xs text-muted-foreground">
                              {material.job_material.subcategory}
                            </div>
                          )}
                          {material.job_material.vendor && (
                            <div className="text-xs text-muted-foreground">
                              Vendor: {material.job_material.vendor}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs px-2 py-1 bg-muted rounded">
                          {CATEGORY_LABELS[material.job_material.category]}
                        </span>
                      </TableCell>
                      <TableCell className="text-center font-mono">
                        {material.job_material.unit}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 justify-end">
                          <span className="text-muted-foreground">$</span>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder={material.job_material.unit_cost.toFixed(2)}
                            value={
                              material.unit_cost_override !== null
                                ? material.unit_cost_override
                                : ''
                            }
                            onChange={(e) =>
                              updateUnitCostOverride(material.id, e.target.value)
                            }
                            className="w-20 h-8 text-right font-mono"
                          />
                        </div>
                        {material.unit_cost_override !== null && (
                          <div className="text-xs text-muted-foreground text-right mt-1">
                            List: {formatCurrency(material.job_material.unit_cost)}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          step={material.job_material.unit === 'SF' || material.job_material.unit === 'LF' ? '0.1' : '1'}
                          value={material.quantity}
                          onChange={(e) =>
                            updateQuantity(material.id, parseFloat(e.target.value) || 0)
                          }
                          className="w-20 h-8 text-center font-mono"
                        />
                        {material.job_material.min_quantity && material.quantity < material.job_material.min_quantity && (
                          <div className="text-xs text-amber-600 text-center mt-1">
                            Min: {material.job_material.min_quantity}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold">
                        {formatCurrency(lineTotal)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeMaterial(material.id)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
              <TableFooter>
                <TableRow className="bg-muted/50">
                  <TableCell colSpan={6} className="text-right font-semibold">
                    Materials Total
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-lg">
                    {formatCurrency(grandTotal)}
                  </TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        )}

        {/* Summary Cards */}
        {materials.length > 0 && (
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-4">
                <div className="text-sm text-muted-foreground">Total Items</div>
                <div className="text-2xl font-bold">{materials.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <div className="text-sm text-muted-foreground">Total Quantity</div>
                <div className="text-2xl font-bold">
                  {materials.reduce((sum, m) => sum + m.quantity, 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <div className="text-sm text-muted-foreground">Materials Cost</div>
                <div className="text-2xl font-bold text-primary">
                  {formatCurrency(grandTotal)}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
