import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface ChartContainerProps {
  title: string
  description?: string
  children: React.ReactNode
  className?: string
}

export function ChartContainer({
  title,
  description,
  children,
  className,
}: ChartContainerProps) {
  return (
    <Card className={cn('', className)}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

interface BarChartProps {
  data: {
    label: string
    value: number
    color?: string
  }[]
  maxValue?: number
  showValues?: boolean
  valueFormatter?: (value: number) => string
  height?: number
}

export function SimpleBarChart({
  data,
  maxValue,
  showValues = true,
  valueFormatter = (v) => v.toString(),
  height = 200,
}: BarChartProps) {
  const max = maxValue || Math.max(...data.map((d) => d.value), 1)

  return (
    <div className="space-y-3" style={{ minHeight: height }}>
      {data.map((item, index) => {
        const percentage = (item.value / max) * 100

        return (
          <div key={index} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="truncate font-medium">{item.label}</span>
              {showValues && (
                <span className="text-muted-foreground">
                  {valueFormatter(item.value)}
                </span>
              )}
            </div>
            <div className="h-3 w-full rounded-full bg-muted">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-500',
                  item.color || 'bg-primary'
                )}
                style={{ width: `${Math.max(percentage, 1)}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

interface HorizontalBarChartProps {
  data: {
    label: string
    value: number
    secondaryValue?: number
    color?: string
    secondaryColor?: string
  }[]
  maxValue?: number
  showValues?: boolean
  valueFormatter?: (value: number) => string
}

export function HorizontalStackedBarChart({
  data,
  maxValue,
  showValues = true,
  valueFormatter = (v) => v.toString(),
}: HorizontalBarChartProps) {
  const max = maxValue || Math.max(...data.map((d) => d.value + (d.secondaryValue || 0)), 1)

  return (
    <div className="space-y-4">
      {data.map((item, index) => {
        const primaryPct = (item.value / max) * 100
        const secondaryPct = item.secondaryValue ? (item.secondaryValue / max) * 100 : 0

        return (
          <div key={index} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{item.label}</span>
              {showValues && (
                <div className="flex gap-3 text-xs">
                  <span className="text-green-600">{valueFormatter(item.value)}</span>
                  {item.secondaryValue !== undefined && (
                    <span className="text-red-600">{valueFormatter(item.secondaryValue)}</span>
                  )}
                </div>
              )}
            </div>
            <div className="flex h-4 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn('h-full transition-all duration-500', item.color || 'bg-green-500')}
                style={{ width: `${Math.max(primaryPct, 0.5)}%` }}
              />
              {item.secondaryValue !== undefined && (
                <div
                  className={cn(
                    'h-full transition-all duration-500',
                    item.secondaryColor || 'bg-red-500'
                  )}
                  style={{ width: `${Math.max(secondaryPct, 0.5)}%` }}
                />
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

interface LineChartProps {
  data: {
    label: string
    value: number
  }[]
  height?: number
  showDots?: boolean
  valueFormatter?: (value: number) => string
}

export function SimpleLineChart({
  data,
  height = 200,
  showDots = true,
  valueFormatter = (v) => v.toString(),
}: LineChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center text-muted-foreground" style={{ height }}>
        No data available
      </div>
    )
  }

  const maxValue = Math.max(...data.map((d) => d.value), 1)
  const minValue = Math.min(...data.map((d) => d.value), 0)
  const range = maxValue - minValue || 1

  const padding = 40
  const chartWidth = 100
  const chartHeight = 100

  // Generate path points
  const points = data.map((item, index) => {
    const x = (index / (data.length - 1 || 1)) * chartWidth
    const y = chartHeight - ((item.value - minValue) / range) * chartHeight
    return { x, y, value: item.value, label: item.label }
  })

  // Create SVG path
  const pathD = points
    .map((point, index) => (index === 0 ? `M ${point.x} ${point.y}` : `L ${point.x} ${point.y}`))
    .join(' ')

  // Create area path
  const areaD = `${pathD} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`

  return (
    <div className="relative" style={{ height }}>
      <svg
        viewBox={`-${padding} -10 ${chartWidth + padding * 2} ${chartHeight + 40}`}
        className="h-full w-full"
        preserveAspectRatio="none"
      >
        {/* Area fill */}
        <path d={areaD} fill="url(#gradient)" opacity="0.2" />

        {/* Line */}
        <path d={pathD} fill="none" stroke="hsl(var(--primary))" strokeWidth="2" />

        {/* Dots and labels */}
        {showDots &&
          points.map((point, index) => (
            <g key={index}>
              <circle
                cx={point.x}
                cy={point.y}
                r="4"
                fill="hsl(var(--primary))"
                stroke="hsl(var(--background))"
                strokeWidth="2"
              />
              {/* X-axis labels */}
              <text
                x={point.x}
                y={chartHeight + 15}
                textAnchor="middle"
                className="fill-muted-foreground text-[8px]"
              >
                {point.label}
              </text>
            </g>
          ))}

        {/* Y-axis labels */}
        <text x="-5" y="5" textAnchor="end" className="fill-muted-foreground text-[8px]">
          {valueFormatter(maxValue)}
        </text>
        <text x="-5" y={chartHeight} textAnchor="end" className="fill-muted-foreground text-[8px]">
          {valueFormatter(minValue)}
        </text>

        {/* Gradient definition */}
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}

interface PieChartProps {
  data: {
    label: string
    value: number
    color: string
  }[]
  size?: number
  showLegend?: boolean
  valueFormatter?: (value: number) => string
}

export function SimplePieChart({
  data,
  size = 200,
  showLegend = true,
  valueFormatter = (v) => v.toString(),
}: PieChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1
  const radius = 40
  const center = 50

  let currentAngle = -90 // Start from top

  const slices = data.map((item) => {
    const percentage = (item.value / total) * 100
    const angle = (percentage / 100) * 360
    const startAngle = currentAngle
    const endAngle = currentAngle + angle
    currentAngle = endAngle

    // Calculate arc path
    const startRad = (startAngle * Math.PI) / 180
    const endRad = (endAngle * Math.PI) / 180

    const x1 = center + radius * Math.cos(startRad)
    const y1 = center + radius * Math.sin(startRad)
    const x2 = center + radius * Math.cos(endRad)
    const y2 = center + radius * Math.sin(endRad)

    const largeArc = angle > 180 ? 1 : 0

    const pathD =
      percentage >= 100
        ? `M ${center} ${center - radius} A ${radius} ${radius} 0 1 1 ${center - 0.001} ${center - radius}`
        : `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`

    return {
      ...item,
      pathD,
      percentage,
    }
  })

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 100 100" className="h-auto" style={{ width: size, height: size }}>
        {slices.map((slice, index) => (
          <path
            key={index}
            d={slice.pathD}
            fill={slice.color}
            className="transition-opacity hover:opacity-80"
          />
        ))}
        {/* Center hole for donut effect */}
        <circle cx={center} cy={center} r={radius * 0.6} fill="hsl(var(--background))" />
      </svg>

      {showLegend && (
        <div className="space-y-2">
          {slices.map((slice, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: slice.color }} />
              <span className="text-muted-foreground">{slice.label}</span>
              <span className="font-medium">{valueFormatter(slice.value)}</span>
              <span className="text-xs text-muted-foreground">({slice.percentage.toFixed(0)}%)</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
