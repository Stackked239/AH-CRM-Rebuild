'use client'

import { useCallback } from 'react'
import { Settings, DollarSign, Clock, Percent } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import type { BidSheetFinancials } from '@/types/database'

interface FinancialsTabProps {
  financials: BidSheetFinancials
  onChange: (financials: BidSheetFinancials) => void
}

interface FinancialField {
  key: keyof BidSheetFinancials
  label: string
  type: 'number' | 'percentage' | 'currency'
  step?: number
  description?: string
}

const CORE_RATES: FinancialField[] = [
  { key: 'hourly_rate', label: 'Hourly Rate', type: 'currency', description: 'Base hourly rate for labor' },
  { key: 'overhead_markup', label: 'Overhead Markup', type: 'number', step: 0.01, description: 'Multiplier for labor costs' },
  { key: 'gross_margin', label: 'Gross Margin', type: 'percentage', description: 'Target profit margin' },
  { key: 'mobilization_pct', label: 'Mobilization %', type: 'percentage', description: 'Setup/mobilization charge' },
  { key: 'admin_pct', label: 'Admin %', type: 'percentage', description: 'Administrative overhead' },
]

const WINDOW_SITE_RATES: FinancialField[] = [
  { key: 'prestige_hrs_per_lf', label: 'Prestige Hrs/LF', type: 'number', step: 0.01 },
  { key: 'heritage_hrs_per_lf', label: 'Heritage Hrs/LF', type: 'number', step: 0.01 },
  { key: 'standard_hrs_per_lf', label: 'Standard Hrs/LF', type: 'number', step: 0.01 },
  { key: 'standard_hrs_per_ui', label: 'Standard Hrs/UI', type: 'number', step: 0.01 },
]

const WINDOW_SASH_RATES: FinancialField[] = [
  { key: 'heritage_hrs_per_ui_plus', label: 'Heritage Hrs/UI+', type: 'number', step: 0.01 },
  { key: 'admin_hrs_per_sash', label: 'Admin Hrs/Sash', type: 'number', step: 0.01 },
  { key: 'thick_sash_addtl_hrs', label: 'Thick Sash Add\'l Hrs', type: 'number', step: 0.01 },
  { key: 'build_finish_hrs_per_sash', label: 'Build Finish Hrs/Sash', type: 'number', step: 0.01 },
  { key: 'build_hrs_per_jamb_sash', label: 'Build Hrs/Jamb Sash', type: 'number', step: 0.01 },
  { key: 'materials_per_sash', label: 'Materials/Sash', type: 'currency' },
]

const WINDOW_GLASS_RATES: FinancialField[] = [
  { key: 'build_hrs_per_lite', label: 'Build Hrs/Lite', type: 'number', step: 0.01 },
  { key: 'finish_hrs_per_jamb_sash', label: 'Finish Hrs/Jamb Sash', type: 'number', step: 0.01 },
  { key: 'basic_hrs_per_lite', label: 'Basic Hrs/Lite', type: 'number', step: 0.01 },
  { key: 'standard_hrs_per_lite', label: 'Standard Hrs/Lite', type: 'number', step: 0.01 },
]

const JAMB_RATES: FinancialField[] = [
  { key: 'sundries_hrs_per_jamb', label: 'Sundries Hrs/Jamb', type: 'number', step: 0.01 },
  { key: 'jamb_liner_hrs', label: 'Jamb Liner Hrs', type: 'number', step: 0.01 },
  { key: 'materials_per_jamb', label: 'Materials/Jamb', type: 'currency' },
  { key: 'install_hrs_per_jamb', label: 'Install Hrs/Jamb', type: 'number', step: 0.01 },
  { key: 'remove_hrs_per_jamb', label: 'Remove Hrs/Jamb', type: 'number', step: 0.01 },
  { key: 'build_hrs_per_jamb', label: 'Build Hrs/Jamb', type: 'number', step: 0.01 },
]

const WEATHERSTRIP_RATES: FinancialField[] = [
  { key: 'weatherstrip_mat_per_lf', label: 'Material/LF', type: 'currency' },
  { key: 'weatherstrip_lf_per_hr', label: 'LF/Hour', type: 'number', step: 0.1 },
]

const TRIM_RATES: FinancialField[] = [
  { key: 'trim_hrs_per_lf_restore', label: 'Restore Hrs/LF', type: 'number', step: 0.01 },
  { key: 'trim_hrs_per_lf_install', label: 'Install Hrs/LF', type: 'number', step: 0.01 },
]

const STORM_SCREEN_RATES: FinancialField[] = [
  { key: 'storm_build_hrs', label: 'Storm Build Hrs', type: 'number', step: 0.01 },
  { key: 'storm_finish_hrs', label: 'Storm Finish Hrs', type: 'number', step: 0.01 },
  { key: 'storm_bf_accoya', label: 'Storm BF Accoya', type: 'number', step: 0.01 },
  { key: 'storm_materials_per_piece', label: 'Storm Materials/Piece', type: 'currency' },
  { key: 'storm_install_hrs', label: 'Storm Install Hrs', type: 'number', step: 0.01 },
  { key: 'screen_build_hrs', label: 'Screen Build Hrs', type: 'number', step: 0.01 },
  { key: 'screen_finish_hrs', label: 'Screen Finish Hrs', type: 'number', step: 0.01 },
  { key: 'screen_bf_accoya', label: 'Screen BF Accoya', type: 'number', step: 0.01 },
  { key: 'screen_materials_per_piece', label: 'Screen Materials/Piece', type: 'currency' },
  { key: 'screen_install_hrs', label: 'Screen Install Hrs', type: 'number', step: 0.01 },
]

const DOOR_RATES: FinancialField[] = [
  { key: 'heritage_jamb_hrs_per_lf', label: 'Heritage Jamb Hrs/LF', type: 'number', step: 0.01 },
  { key: 'standard_jamb_hrs_per_lf', label: 'Standard Jamb Hrs/LF', type: 'number', step: 0.01 },
  { key: 'heritage_slab_hrs_per_sf', label: 'Heritage Slab Hrs/SF', type: 'number', step: 0.01 },
  { key: 'standard_slab_hrs_per_sf', label: 'Standard Slab Hrs/SF', type: 'number', step: 0.01 },
  { key: 'heritage_hrs_per_lite_door', label: 'Heritage Hrs/Lite', type: 'number', step: 0.01 },
  { key: 'standard_hrs_per_lite_door', label: 'Standard Hrs/Lite', type: 'number', step: 0.01 },
  { key: 'heritage_hrs_per_panel', label: 'Heritage Hrs/Panel', type: 'number', step: 0.01 },
  { key: 'standard_hrs_per_panel', label: 'Standard Hrs/Panel', type: 'number', step: 0.01 },
  { key: 'materials_per_door', label: 'Materials/Door', type: 'currency' },
]

const DOOR_BUILD_RATES: FinancialField[] = [
  { key: 'door_jamb_build_hrs', label: 'Jamb Build Hrs', type: 'number', step: 0.01 },
  { key: 'door_jamb_build_finish_hrs', label: 'Jamb Build Finish Hrs', type: 'number', step: 0.01 },
  { key: 'door_slab_build_hrs', label: 'Slab Build Hrs', type: 'number', step: 0.01 },
  { key: 'door_slab_build_finish_hrs', label: 'Slab Build Finish Hrs', type: 'number', step: 0.01 },
  { key: 'door_build_hrs_per_panel', label: 'Build Hrs/Panel', type: 'number', step: 0.01 },
  { key: 'door_build_hrs_per_lite', label: 'Build Hrs/Lite', type: 'number', step: 0.01 },
  { key: 'door_lite_panel_build_finish_hrs', label: 'Lite/Panel Finish Hrs', type: 'number', step: 0.01 },
  { key: 'door_jamb_install_hrs', label: 'Jamb Install Hrs', type: 'number', step: 0.01 },
  { key: 'door_jamb_remove_hrs', label: 'Jamb Remove Hrs', type: 'number', step: 0.01 },
]

const SHUTTER_RATES: FinancialField[] = [
  { key: 'louvered_build_hrs_per_sf', label: 'Louvered Hrs/SF', type: 'number', step: 0.01 },
  { key: 'board_batten_build_hrs_per_sf', label: 'Board & Batten Hrs/SF', type: 'number', step: 0.01 },
  { key: 'raised_panel_build_hrs_per_sf', label: 'Raised Panel Hrs/SF', type: 'number', step: 0.01 },
  { key: 'shaker_build_hrs_per_sf', label: 'Shaker Hrs/SF', type: 'number', step: 0.01 },
  { key: 'build_hrs_per_panel_shutter', label: 'Build Hrs/Panel', type: 'number', step: 0.01 },
  { key: 'prime_hrs_per_shutter', label: 'Prime Hrs/Shutter', type: 'number', step: 0.01 },
  { key: 'paint_hrs_per_shutter', label: 'Paint Hrs/Shutter', type: 'number', step: 0.01 },
  { key: 'install_hrs_per_shutter', label: 'Install Hrs/Shutter', type: 'number', step: 0.01 },
  { key: 'materials_per_shutter', label: 'Materials/Shutter', type: 'currency' },
]

const CARE_PLUS_RATES: FinancialField[] = [
  { key: 'care_plus_per_sf', label: 'Care+ Per SF', type: 'currency' },
  { key: 'care_plus_mats', label: 'Care+ Materials', type: 'currency' },
]

const STEEL_RATES: FinancialField[] = [
  { key: 'steel_frame_hrs_per_lf', label: 'Frame Hrs/LF', type: 'number', step: 0.01 },
  { key: 'steel_sundries_per_sash', label: 'Sundries/Sash', type: 'currency' },
  { key: 'steel_shop_hrs_per_sash_lite', label: 'Shop Hrs/Sash Lite', type: 'number', step: 0.01 },
  { key: 'steel_blasting_per_lite', label: 'Blasting/Lite', type: 'currency' },
  { key: 'steel_site_hrs_per_sf', label: 'Site Hrs/SF', type: 'number', step: 0.01 },
  { key: 'steel_materials_per_lite', label: 'Materials/Lite', type: 'currency' },
  { key: 'steel_materials_per_frame_lf', label: 'Materials/Frame LF', type: 'currency' },
]

const ACCOYA_RATES: FinancialField[] = [
  { key: 'accoya_bf_sash_divisor', label: 'BF Sash Divisor', type: 'number', step: 0.01 },
  { key: 'accoya_bf_per_lite', label: 'BF Per Lite', type: 'number', step: 0.01 },
]

function FinancialFieldGroup({
  title,
  description,
  icon: Icon,
  fields,
  financials,
  onChange,
}: {
  title: string
  description?: string
  icon?: React.ElementType
  fields: FinancialField[]
  financials: BidSheetFinancials
  onChange: (field: keyof BidSheetFinancials, value: number) => void
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          {Icon && <Icon className="h-4 w-4" />}
          {title}
        </CardTitle>
        {description && <CardDescription className="text-xs">{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {fields.map((field) => (
            <div key={field.key} className="space-y-1">
              <Label className="text-xs">{field.label}</Label>
              <div className="relative">
                {field.type === 'currency' && (
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                    $
                  </span>
                )}
                <Input
                  type="number"
                  step={field.step || (field.type === 'percentage' ? 0.01 : 0.01)}
                  value={(financials[field.key] as number) || ''}
                  onChange={(e) => onChange(field.key, parseFloat(e.target.value) || 0)}
                  className={`h-8 text-sm ${field.type === 'currency' ? 'pl-6' : ''} ${
                    field.type === 'percentage' ? 'pr-6' : ''
                  }`}
                />
                {field.type === 'percentage' && (
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                    %
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export function FinancialsTab({ financials, onChange }: FinancialsTabProps) {
  const handleFieldChange = useCallback(
    (field: keyof BidSheetFinancials, value: number) => {
      onChange({
        ...financials,
        [field]: value,
        updated_at: new Date().toISOString(),
      })
    },
    [financials, onChange]
  )

  return (
    <div className="space-y-6">
      {/* Core Rates */}
      <FinancialFieldGroup
        title="Core Rates"
        description="Base rates and margins applied to all calculations"
        icon={DollarSign}
        fields={CORE_RATES}
        financials={financials}
        onChange={handleFieldChange}
      />

      <Separator />

      {/* Window Rates */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Window Rates
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <FinancialFieldGroup
            title="Site Work (Per LF)"
            fields={WINDOW_SITE_RATES}
            financials={financials}
            onChange={handleFieldChange}
          />
          <FinancialFieldGroup
            title="Sash Work"
            fields={WINDOW_SASH_RATES}
            financials={financials}
            onChange={handleFieldChange}
          />
          <FinancialFieldGroup
            title="Glass/Lite Work"
            fields={WINDOW_GLASS_RATES}
            financials={financials}
            onChange={handleFieldChange}
          />
          <FinancialFieldGroup
            title="Jamb Work"
            fields={JAMB_RATES}
            financials={financials}
            onChange={handleFieldChange}
          />
        </div>
      </div>

      <Separator />

      {/* Supplemental Window Rates */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Supplemental Window Rates</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <FinancialFieldGroup
            title="Weatherstripping"
            fields={WEATHERSTRIP_RATES}
            financials={financials}
            onChange={handleFieldChange}
          />
          <FinancialFieldGroup
            title="Trim"
            fields={TRIM_RATES}
            financials={financials}
            onChange={handleFieldChange}
          />
        </div>
        <FinancialFieldGroup
          title="Storms & Screens"
          fields={STORM_SCREEN_RATES}
          financials={financials}
          onChange={handleFieldChange}
        />
      </div>

      <Separator />

      {/* Door Rates */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Door Rates</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <FinancialFieldGroup
            title="Restoration Rates"
            fields={DOOR_RATES}
            financials={financials}
            onChange={handleFieldChange}
          />
          <FinancialFieldGroup
            title="Build Rates"
            fields={DOOR_BUILD_RATES}
            financials={financials}
            onChange={handleFieldChange}
          />
        </div>
      </div>

      <Separator />

      {/* Shutter Rates */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Shutter Rates</h2>
        <FinancialFieldGroup
          title="Shutter Build & Finish"
          fields={SHUTTER_RATES}
          financials={financials}
          onChange={handleFieldChange}
        />
      </div>

      <Separator />

      {/* Special Rates */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Special Rates
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <FinancialFieldGroup
            title="Austin Care+"
            fields={CARE_PLUS_RATES}
            financials={financials}
            onChange={handleFieldChange}
          />
          <FinancialFieldGroup
            title="Steel Windows"
            fields={STEEL_RATES}
            financials={financials}
            onChange={handleFieldChange}
          />
          <FinancialFieldGroup
            title="Accoya Materials"
            fields={ACCOYA_RATES}
            financials={financials}
            onChange={handleFieldChange}
          />
        </div>
      </div>
    </div>
  )
}
