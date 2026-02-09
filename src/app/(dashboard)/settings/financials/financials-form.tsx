'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Save, RotateCcw } from 'lucide-react'
import { DEFAULT_FINANCIALS, FINANCIAL_CATEGORIES, FINANCIAL_FIELD_LABELS } from '@/lib/data/financial-defaults'
import { updateFinancialDefaultsAction, resetFinancialDefaultsAction } from './actions'

interface FinancialsFormProps {
  defaults: typeof DEFAULT_FINANCIALS
  categories: typeof FINANCIAL_CATEGORIES
  fieldLabels: typeof FINANCIAL_FIELD_LABELS
}

export function FinancialsForm({ defaults, categories, fieldLabels }: FinancialsFormProps) {
  const [formData, setFormData] = useState<typeof DEFAULT_FINANCIALS>(defaults)
  const [isLoading, setIsLoading] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  const handleChange = (field: string, value: string) => {
    const numValue = parseFloat(value) || 0
    setFormData((prev) => ({ ...prev, [field]: numValue }))
    setHasChanges(true)
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      await updateFinancialDefaultsAction(formData)
      setHasChanges(false)
    } catch (error) {
      console.error('Error saving financial defaults:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = async () => {
    setIsLoading(true)
    try {
      const resetData = await resetFinancialDefaultsAction()
      setFormData(resetData)
      setHasChanges(false)
    } catch (error) {
      console.error('Error resetting financial defaults:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const categoryEntries = Object.entries(categories)

  return (
    <div className="space-y-6">
      <div className="flex justify-end gap-2">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" disabled={isLoading}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset to Defaults
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset Financial Defaults?</AlertDialogTitle>
              <AlertDialogDescription>
                This will reset all financial rates to their original default values.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleReset}>Reset</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Button onClick={handleSave} disabled={isLoading || !hasChanges}>
          <Save className="mr-2 h-4 w-4" />
          {isLoading ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <Tabs defaultValue={categoryEntries[0]?.[0]} className="w-full">
        <TabsList className="flex-wrap h-auto gap-1 bg-transparent p-0 mb-4">
          {categoryEntries.map(([key, category]) => (
            <TabsTrigger
              key={key}
              value={key}
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-md px-3 py-1.5 text-sm"
            >
              {category.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {categoryEntries.map(([key, category]) => (
          <TabsContent key={key} value={key} className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>{category.label}</CardTitle>
                <CardDescription>
                  Configure default rates for {category.label.toLowerCase()} calculations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {category.fields.map((field) => {
                    const fieldInfo = fieldLabels[field]
                    const value = formData[field as keyof typeof formData]

                    return (
                      <div key={field} className="space-y-2">
                        <Label htmlFor={field} className="text-sm">
                          {fieldInfo?.label || field}
                        </Label>
                        <div className="flex items-center gap-2">
                          <Input
                            id={field}
                            type="number"
                            step="0.01"
                            value={value}
                            onChange={(e) => handleChange(field, e.target.value)}
                            className="flex-1"
                          />
                          <span className="text-xs text-muted-foreground w-16 text-right">
                            {fieldInfo?.unit || ''}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {hasChanges && (
        <div className="fixed bottom-4 right-4 bg-background border rounded-lg shadow-lg p-4 flex items-center gap-4">
          <span className="text-sm text-muted-foreground">You have unsaved changes</span>
          <Button onClick={handleSave} disabled={isLoading} size="sm">
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      )}
    </div>
  )
}
