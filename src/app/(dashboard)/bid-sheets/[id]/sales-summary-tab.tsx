'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'
import type { SalesSummaryTotals } from '@/lib/calculations/sales-summary'
import { formatCurrency } from '@/lib/calculations/sales-summary'

interface SalesSummaryTabProps {
  summary: SalesSummaryTotals
}

export function SalesSummaryTab({ summary }: SalesSummaryTabProps) {
  const hasSteel = summary.grandTotal.steel > 0

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardHeader className="pb-2">
            <CardDescription className="text-emerald-700">Prestige Tier</CardDescription>
            <CardTitle className="text-3xl text-emerald-700">
              {formatCurrency(summary.grandTotal.prestige)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-emerald-600">
              Premium restoration with enhanced detailing and finish
            </p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader className="pb-2">
            <CardDescription className="text-blue-700">Heritage Tier</CardDescription>
            <CardTitle className="text-3xl text-blue-700">
              {formatCurrency(summary.grandTotal.heritage)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-blue-600">
              Standard restoration meeting historic preservation standards
            </p>
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-amber-50/50">
          <CardHeader className="pb-2">
            <CardDescription className="text-amber-700">Standard Tier</CardDescription>
            <CardTitle className="text-3xl text-amber-700">
              {formatCurrency(summary.grandTotal.standard)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-amber-600">
              Essential restoration with basic finish options
            </p>
          </CardContent>
        </Card>

        {hasSteel && (
          <Card className="border-slate-200 bg-slate-50/50">
            <CardHeader className="pb-2">
              <CardDescription className="text-slate-700">Steel Casement</CardDescription>
              <CardTitle className="text-3xl text-slate-700">
                {formatCurrency(summary.grandTotal.steel)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600">
                Steel window restoration with specialized treatment
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Detailed Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle>Pricing Breakdown</CardTitle>
          <CardDescription>Detailed line item pricing by service tier</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[300px]">Category</TableHead>
                <TableHead className="text-right text-emerald-700">Prestige</TableHead>
                <TableHead className="text-right text-blue-700">Heritage</TableHead>
                <TableHead className="text-right text-amber-700">Standard</TableHead>
                {hasSteel && (
                  <TableHead className="text-right text-slate-700">Steel</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {summary.lineItems.map((item, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{item.label}</TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrency(item.prestige)}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrency(item.heritage)}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrency(item.standard)}
                  </TableCell>
                  {hasSteel && (
                    <TableCell className="text-right font-mono">
                      {item.steel > 0 ? formatCurrency(item.steel) : '—'}
                    </TableCell>
                  )}
                </TableRow>
              ))}

              {/* Subtotal Row */}
              <TableRow className="border-t-2">
                <TableCell className="font-semibold">Subtotal</TableCell>
                <TableCell className="text-right font-mono font-semibold">
                  {formatCurrency(summary.totals.prestige)}
                </TableCell>
                <TableCell className="text-right font-mono font-semibold">
                  {formatCurrency(summary.totals.heritage)}
                </TableCell>
                <TableCell className="text-right font-mono font-semibold">
                  {formatCurrency(summary.totals.standard)}
                </TableCell>
                {hasSteel && (
                  <TableCell className="text-right font-mono font-semibold">
                    {formatCurrency(summary.totals.steel)}
                  </TableCell>
                )}
              </TableRow>

              {/* Bond Row */}
              {summary.bond && (
                <TableRow>
                  <TableCell className="text-muted-foreground">Performance Bond</TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground">
                    {formatCurrency(summary.bond.prestige)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground">
                    {formatCurrency(summary.bond.heritage)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground">
                    {formatCurrency(summary.bond.standard)}
                  </TableCell>
                  {hasSteel && (
                    <TableCell className="text-right font-mono text-muted-foreground">
                      {formatCurrency(summary.bond.steel)}
                    </TableCell>
                  )}
                </TableRow>
              )}

              {/* Travel Row */}
              {summary.travel && (
                <TableRow>
                  <TableCell className="text-muted-foreground">Travel</TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground">
                    {formatCurrency(summary.travel)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground">
                    {formatCurrency(summary.travel)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground">
                    {formatCurrency(summary.travel)}
                  </TableCell>
                  {hasSteel && (
                    <TableCell className="text-right font-mono text-muted-foreground">
                      {summary.totals.steel > 0 ? formatCurrency(summary.travel) : '—'}
                    </TableCell>
                  )}
                </TableRow>
              )}
            </TableBody>
            <TableFooter>
              <TableRow className="bg-muted/50">
                <TableCell className="font-bold text-base">Grand Total</TableCell>
                <TableCell className="text-right font-mono font-bold text-base text-emerald-700">
                  {formatCurrency(summary.grandTotal.prestige)}
                </TableCell>
                <TableCell className="text-right font-mono font-bold text-base text-blue-700">
                  {formatCurrency(summary.grandTotal.heritage)}
                </TableCell>
                <TableCell className="text-right font-mono font-bold text-base text-amber-700">
                  {formatCurrency(summary.grandTotal.standard)}
                </TableCell>
                {hasSteel && (
                  <TableCell className="text-right font-mono font-bold text-base text-slate-700">
                    {formatCurrency(summary.grandTotal.steel)}
                  </TableCell>
                )}
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>

      {/* Tier Descriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Service Tier Descriptions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-emerald-700">Prestige</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Full museum-quality restoration</li>
                <li>• Premium finish options</li>
                <li>• Extended warranty coverage</li>
                <li>• Priority scheduling</li>
                <li>• Detailed documentation</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-blue-700">Heritage</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Complete historic restoration</li>
                <li>• Period-appropriate materials</li>
                <li>• Meets preservation standards</li>
                <li>• Standard warranty</li>
                <li>• Photo documentation</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-amber-700">Standard</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Essential restoration work</li>
                <li>• Quality materials</li>
                <li>• Functional improvements</li>
                <li>• Basic warranty</li>
                <li>• Completion photos</li>
              </ul>
            </div>

            {hasSteel && (
              <div className="space-y-2">
                <h3 className="font-semibold text-slate-700">Steel Casement</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Specialized steel work</li>
                  <li>• Media blasting prep</li>
                  <li>• Rust treatment</li>
                  <li>• Protective coating</li>
                  <li>• Hardware restoration</li>
                </ul>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
