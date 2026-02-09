'use client'

import { useState, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { ArrowLeft, Save, Calculator, FileText, ExternalLink, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import type {
  BidSheetFinancials,
  BidSheetWindow,
  BidSheetDoor,
  BidSheetShutter,
  BidSheetMiscItem,
  BidSheetTravel,
  JobMaterial,
} from '@/types/database'
import { type FullBidSheetData, DEFAULT_FINANCIALS } from '@/lib/data/bid-sheet-defaults'
import { generateSalesSummary, formatCurrency } from '@/lib/calculations/sales-summary'
import { WindowsGrid } from './windows-grid'
import { DoorsGrid } from './doors-grid'
import { ShuttersGrid } from './shutters-grid'
import { MiscItemsGrid } from './misc-items-grid'
import { SalesSummaryTab } from './sales-summary-tab'
import { TravelCalculator } from './travel-calculator'
import { FinancialsTab } from './financials-tab'
import { JobMaterialsTab, type MaterialLineItem } from './job-materials-tab'
import { saveBidSheetComplete } from './actions'

export type { FullBidSheetData }

// Extended data type including materials
export interface FullBidSheetDataWithMaterials extends FullBidSheetData {
  materials: MaterialLineItem[]
  availableMaterials: JobMaterial[]
}

interface BidSheetEditorProps {
  initialData: FullBidSheetData
  initialMaterials?: MaterialLineItem[]
  availableMaterials?: JobMaterial[]
}

const statusColors: Record<string, string> = {
  draft: 'bg-gray-500',
  sent: 'bg-blue-500',
  approved: 'bg-green-500',
  rejected: 'bg-red-500',
  expired: 'bg-yellow-500',
}

export function BidSheetEditor({ initialData, initialMaterials = [], availableMaterials = [] }: BidSheetEditorProps) {
  const [windows, setWindows] = useState<BidSheetWindow[]>(initialData.windows)
  const [doors, setDoors] = useState<BidSheetDoor[]>(initialData.doors)
  const [shutters, setShutters] = useState<BidSheetShutter[]>(initialData.shutters)
  const [miscItems, setMiscItems] = useState<BidSheetMiscItem[]>(initialData.miscItems)
  const [materials, setMaterials] = useState<MaterialLineItem[]>(initialMaterials)
  const [travel, setTravel] = useState<BidSheetTravel | null>(initialData.travel)
  // Use default financials if none exist
  const defaultFinancialsWithId: BidSheetFinancials = {
    ...DEFAULT_FINANCIALS,
    id: crypto.randomUUID(),
    bid_sheet_id: initialData.bidSheet.id,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  const [financials, setFinancials] = useState<BidSheetFinancials>(
    initialData.financials || defaultFinancialsWithId
  )
  const [isSaving, setIsSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('windows')

  // Calculate sales summary whenever data changes
  const salesSummary = useMemo(() => {
    return generateSalesSummary(windows, doors, shutters, miscItems, travel, financials)
  }, [windows, doors, shutters, miscItems, travel, financials])

  // Handlers for updating line items
  const handleWindowsChange = useCallback((updatedWindows: BidSheetWindow[]) => {
    setWindows(updatedWindows)
  }, [])

  const handleDoorsChange = useCallback((updatedDoors: BidSheetDoor[]) => {
    setDoors(updatedDoors)
  }, [])

  const handleShuttersChange = useCallback((updatedShutters: BidSheetShutter[]) => {
    setShutters(updatedShutters)
  }, [])

  const handleMiscItemsChange = useCallback((updatedMiscItems: BidSheetMiscItem[]) => {
    setMiscItems(updatedMiscItems)
  }, [])

  const handleMaterialsChange = useCallback((updatedMaterials: MaterialLineItem[]) => {
    setMaterials(updatedMaterials)
  }, [])

  const handleTravelChange = useCallback((updatedTravel: BidSheetTravel | null) => {
    setTravel(updatedTravel)
  }, [])

  const handleFinancialsChange = useCallback((updatedFinancials: BidSheetFinancials) => {
    setFinancials(updatedFinancials)
  }, [])

  // Save handler
  const handleSave = async () => {
    setIsSaving(true)
    try {
      const result = await saveBidSheetComplete(initialData.bidSheet.id, {
        windows,
        doors,
        shutters,
        miscItems,
        travel,
        financials,
      })

      if (!result.success) {
        console.error('Failed to save bid sheet:', result.error)
      }
    } catch (error) {
      console.error('Error saving bid sheet:', error)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/bid-sheets">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">
                Bid Sheet v{initialData.bidSheet.version}
              </h1>
              <Badge className={statusColors[initialData.bidSheet.status]}>
                {initialData.bidSheet.status.charAt(0).toUpperCase() +
                  initialData.bidSheet.status.slice(1)}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              ID: {initialData.bidSheet.id.slice(0, 8)}...
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {initialData.bidSheet.public_url && (
            <Button variant="outline" asChild>
              <a
                href={initialData.bidSheet.public_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                View Proposal
              </a>
            </Button>
          )}
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Prestige Total</CardDescription>
            <CardTitle className="text-2xl text-emerald-600">
              {formatCurrency(salesSummary.grandTotal.prestige)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Heritage Total</CardDescription>
            <CardTitle className="text-2xl text-blue-600">
              {formatCurrency(salesSummary.grandTotal.heritage)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Standard Total</CardDescription>
            <CardTitle className="text-2xl text-amber-600">
              {formatCurrency(salesSummary.grandTotal.standard)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Steel Total</CardDescription>
            <CardTitle className="text-2xl text-slate-600">
              {formatCurrency(salesSummary.grandTotal.steel)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="windows" className="flex items-center gap-1">
            Windows
            {windows.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {windows.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="doors" className="flex items-center gap-1">
            Doors
            {doors.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {doors.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="shutters" className="flex items-center gap-1">
            Shutters
            {shutters.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {shutters.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="misc" className="flex items-center gap-1">
            Misc
            {miscItems.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {miscItems.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="materials" className="flex items-center gap-1">
            <Package className="mr-1 h-4 w-4" />
            Materials
            {materials.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {materials.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="summary">
            <Calculator className="mr-1 h-4 w-4" />
            Summary
          </TabsTrigger>
          <TabsTrigger value="travel">Travel</TabsTrigger>
          <TabsTrigger value="financials">
            <FileText className="mr-1 h-4 w-4" />
            Financials
          </TabsTrigger>
        </TabsList>

        <TabsContent value="windows" className="space-y-4">
          <WindowsGrid
            bidSheetId={initialData.bidSheet.id}
            windows={windows}
            financials={financials}
            onChange={handleWindowsChange}
          />
        </TabsContent>

        <TabsContent value="doors" className="space-y-4">
          <DoorsGrid
            bidSheetId={initialData.bidSheet.id}
            doors={doors}
            financials={financials}
            onChange={handleDoorsChange}
          />
        </TabsContent>

        <TabsContent value="shutters" className="space-y-4">
          <ShuttersGrid
            bidSheetId={initialData.bidSheet.id}
            shutters={shutters}
            financials={financials}
            onChange={handleShuttersChange}
          />
        </TabsContent>

        <TabsContent value="misc" className="space-y-4">
          <MiscItemsGrid
            bidSheetId={initialData.bidSheet.id}
            items={miscItems}
            financials={financials}
            onChange={handleMiscItemsChange}
          />
        </TabsContent>

        <TabsContent value="materials" className="space-y-4">
          <JobMaterialsTab
            bidSheetId={initialData.bidSheet.id}
            materials={materials}
            availableMaterials={availableMaterials}
            onChange={handleMaterialsChange}
          />
        </TabsContent>

        <TabsContent value="summary" className="space-y-4">
          <SalesSummaryTab summary={salesSummary} />
        </TabsContent>

        <TabsContent value="travel" className="space-y-4">
          <TravelCalculator
            bidSheetId={initialData.bidSheet.id}
            travel={travel}
            financials={financials}
            onChange={handleTravelChange}
          />
        </TabsContent>

        <TabsContent value="financials" className="space-y-4">
          <FinancialsTab
            financials={financials}
            onChange={handleFinancialsChange}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
