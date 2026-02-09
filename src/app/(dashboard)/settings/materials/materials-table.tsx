'use client'

import { useState, useMemo } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Textarea } from '@/components/ui/textarea'
import { MoreHorizontal, Plus, Search } from 'lucide-react'
import type { JobMaterial, MaterialCategory, MaterialUnit } from '@/types/database'
import {
  createJobMaterialAction,
  updateJobMaterialAction,
  deactivateJobMaterialAction,
  reactivateJobMaterialAction,
} from './actions'

interface MaterialsTableProps {
  materials: JobMaterial[]
  categories: MaterialCategory[]
  units: { value: MaterialUnit; label: string }[]
}

export function MaterialsTable({ materials, categories, units }: MaterialsTableProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedMaterial, setSelectedMaterial] = useState<JobMaterial | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Filter state
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')

  // Form state
  const [formData, setFormData] = useState({
    category: 'LUMBER' as MaterialCategory,
    subcategory: '',
    item_name: '',
    unit: 'EACH' as MaterialUnit,
    unit_cost: 0,
    vendor: '',
    notes: '',
    min_quantity: null as number | null,
  })

  const filteredMaterials = useMemo(() => {
    return materials.filter((material) => {
      const matchesSearch =
        searchTerm === '' ||
        material.item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        material.vendor?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        material.subcategory?.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesCategory =
        categoryFilter === 'all' || material.category === categoryFilter

      return matchesSearch && matchesCategory
    })
  }, [materials, searchTerm, categoryFilter])

  const resetForm = () => {
    setFormData({
      category: 'LUMBER',
      subcategory: '',
      item_name: '',
      unit: 'EACH',
      unit_cost: 0,
      vendor: '',
      notes: '',
      min_quantity: null,
    })
  }

  const handleAddMaterial = async () => {
    setIsLoading(true)
    try {
      await createJobMaterialAction({
        category: formData.category,
        subcategory: formData.subcategory || null,
        item_name: formData.item_name,
        unit: formData.unit,
        unit_cost: formData.unit_cost,
        vendor: formData.vendor || null,
        notes: formData.notes || null,
        min_quantity: formData.min_quantity,
      })
      setIsAddDialogOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error creating material:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleEditMaterial = async () => {
    if (!selectedMaterial) return
    setIsLoading(true)
    try {
      await updateJobMaterialAction(selectedMaterial.id, {
        category: formData.category,
        subcategory: formData.subcategory || null,
        item_name: formData.item_name,
        unit: formData.unit,
        unit_cost: formData.unit_cost,
        vendor: formData.vendor || null,
        notes: formData.notes || null,
        min_quantity: formData.min_quantity,
      })
      setIsEditDialogOpen(false)
      setSelectedMaterial(null)
      resetForm()
    } catch (error) {
      console.error('Error updating material:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeactivate = async (material: JobMaterial) => {
    try {
      await deactivateJobMaterialAction(material.id)
    } catch (error) {
      console.error('Error deactivating material:', error)
    }
  }

  const handleReactivate = async (material: JobMaterial) => {
    try {
      await reactivateJobMaterialAction(material.id)
    } catch (error) {
      console.error('Error reactivating material:', error)
    }
  }

  const openEditDialog = (material: JobMaterial) => {
    setSelectedMaterial(material)
    setFormData({
      category: material.category,
      subcategory: material.subcategory || '',
      item_name: material.item_name,
      unit: material.unit,
      unit_cost: material.unit_cost,
      vendor: material.vendor || '',
      notes: material.notes || '',
      min_quantity: material.min_quantity,
    })
    setIsEditDialogOpen(true)
  }

  const getUnitLabel = (unit: MaterialUnit) => {
    return units.find(u => u.value === unit)?.label || unit
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  return (
    <div className="space-y-4">
      {/* Filters and Add Button */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1 w-full sm:w-auto">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search materials..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setIsAddDialogOpen(true) }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Material
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add New Material</DialogTitle>
              <DialogDescription>
                Add a new material to the catalog.
              </DialogDescription>
            </DialogHeader>
            <MaterialForm
              formData={formData}
              setFormData={setFormData}
              categories={categories}
              units={units}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddMaterial} disabled={isLoading || !formData.item_name}>
                {isLoading ? 'Creating...' : 'Add Material'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Materials Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Subcategory</TableHead>
              <TableHead>Unit</TableHead>
              <TableHead className="text-right">Unit Cost</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredMaterials.map((material) => (
              <TableRow key={material.id}>
                <TableCell className="font-medium">{material.item_name}</TableCell>
                <TableCell>
                  <Badge variant="outline">{material.category}</Badge>
                </TableCell>
                <TableCell>{material.subcategory || '-'}</TableCell>
                <TableCell>{material.unit}</TableCell>
                <TableCell className="text-right">{formatCurrency(material.unit_cost)}</TableCell>
                <TableCell>{material.vendor || '-'}</TableCell>
                <TableCell>
                  <Badge variant={material.is_active ? 'default' : 'secondary'}>
                    {material.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEditDialog(material)}>
                        Edit Material
                      </DropdownMenuItem>
                      {material.is_active ? (
                        <DropdownMenuItem
                          onClick={() => handleDeactivate(material)}
                          className="text-destructive"
                        >
                          Deactivate
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem onClick={() => handleReactivate(material)}>
                          Reactivate
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {filteredMaterials.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                  No materials found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Material</DialogTitle>
            <DialogDescription>
              Update material information and pricing.
            </DialogDescription>
          </DialogHeader>
          <MaterialForm
            formData={formData}
            setFormData={setFormData}
            categories={categories}
            units={units}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditMaterial} disabled={isLoading || !formData.item_name}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface MaterialFormProps {
  formData: {
    category: MaterialCategory
    subcategory: string
    item_name: string
    unit: MaterialUnit
    unit_cost: number
    vendor: string
    notes: string
    min_quantity: number | null
  }
  setFormData: React.Dispatch<React.SetStateAction<MaterialFormProps['formData']>>
  categories: MaterialCategory[]
  units: { value: MaterialUnit; label: string }[]
}

function MaterialForm({ formData, setFormData, categories, units }: MaterialFormProps) {
  return (
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select
            value={formData.category}
            onValueChange={(value: MaterialCategory) =>
              setFormData({ ...formData, category: value })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="subcategory">Subcategory</Label>
          <Input
            id="subcategory"
            value={formData.subcategory}
            onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
            placeholder="e.g., Accoya, Mahogany"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="item_name">Item Name</Label>
        <Input
          id="item_name"
          value={formData.item_name}
          onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
          placeholder="e.g., Accoya 4/4 S4S"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="unit">Unit</Label>
          <Select
            value={formData.unit}
            onValueChange={(value: MaterialUnit) =>
              setFormData({ ...formData, unit: value })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select unit" />
            </SelectTrigger>
            <SelectContent>
              {units.map((unit) => (
                <SelectItem key={unit.value} value={unit.value}>
                  {unit.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="unit_cost">Unit Cost ($)</Label>
          <Input
            id="unit_cost"
            type="number"
            step="0.01"
            min="0"
            value={formData.unit_cost}
            onChange={(e) =>
              setFormData({ ...formData, unit_cost: parseFloat(e.target.value) || 0 })
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="vendor">Vendor</Label>
          <Input
            id="vendor"
            value={formData.vendor}
            onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
            placeholder="e.g., Pacific Woodtech"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="min_quantity">Min Quantity</Label>
          <Input
            id="min_quantity"
            type="number"
            min="0"
            value={formData.min_quantity ?? ''}
            onChange={(e) =>
              setFormData({
                ...formData,
                min_quantity: e.target.value ? parseInt(e.target.value) : null,
              })
            }
            placeholder="Optional"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes..."
          rows={2}
        />
      </div>
    </div>
  )
}
