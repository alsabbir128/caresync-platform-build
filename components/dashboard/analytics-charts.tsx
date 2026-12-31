'use client'

import { useMemo } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { formatCurrency, monthLabel } from '@/lib/format'
import type { AppointmentStatus } from '@/lib/types'

interface MonthlyPoint {
  year: number
  month: number
  revenue: number
  appointments: number
}

function buildSixMonthSeries(monthly: MonthlyPoint[]) {
  const now = new Date()
  const points: { label: string; revenue: number; appointments: number }[] = []
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    const year = d.getFullYear()
    const month = d.getMonth() + 1
    const match = monthly.find((m) => m.year === year && m.month === month)
    points.push({
      label: monthLabel(year, month),
      revenue: match?.revenue ?? 0,
      appointments: match?.appointments ?? 0,
    })
  }
  return points
}

const revenueConfig = {
  revenue: { label: 'Revenue', color: 'var(--chart-1)' },
} satisfies ChartConfig

export function RevenueChart({ monthly }: { monthly: MonthlyPoint[] }) {
  const data = useMemo(() => buildSixMonthSeries(monthly), [monthly])

  return (
    <ChartContainer config={revenueConfig} className="h-60 w-full">
      <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-revenue)" stopOpacity={0.28} />
            <stop offset="100%" stopColor="var(--color-revenue)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          width={44}
          tickFormatter={(value: number) => (value >= 1000 ? `${Math.round(value / 1000)}k` : String(value))}
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              indicator="line"
              formatter={(value) => (
                <span className="font-semibold text-foreground tabular">{formatCurrency(Number(value))}</span>
              )}
            />
          }
        />
        <Area
          dataKey="revenue"
          type="monotone"
          fill="url(#revenueFill)"
          stroke="var(--color-revenue)"
          strokeWidth={2.5}
        />
      </AreaChart>
    </ChartContainer>
  )
}

const appointmentConfig = {
  appointments: { label: 'Paid consultations', color: 'var(--chart-2)' },
} satisfies ChartConfig

export function AppointmentsChart({ monthly }: { monthly: MonthlyPoint[] }) {
  const data = useMemo(() => buildSixMonthSeries(monthly), [monthly])

  return (
    <ChartContainer config={appointmentConfig} className="h-60 w-full">
      <BarChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} width={28} />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dashed" />}
        />
        <Bar dataKey="appointments" fill="var(--color-appointments)" radius={[6, 6, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ChartContainer>
  )
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  'in-progress': 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'var(--chart-4)',
  confirmed: 'var(--chart-1)',
  'in-progress': 'var(--chart-2)',
  completed: 'var(--chart-3)',
  cancelled: 'var(--chart-5)',
}

export function StatusBreakdown({
  data,
}: {
  data: { status: string; count: number }[]
}) {
  const total = data.reduce((sum, item) => sum + item.count, 0)
  const rows = [...data].sort((a, b) => b.count - a.count)

  if (total === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">No appointments yet.</p>
  }

  const config = Object.fromEntries(
    rows.map((row) => [
      row.status,
      { label: STATUS_LABELS[row.status] ?? row.status, color: STATUS_COLORS[row.status] ?? 'var(--chart-5)' },
    ])
  ) satisfies ChartConfig

  return (
    <div className="flex flex-col gap-4">
      <ChartContainer config={config} className="h-8 w-full">
        <BarChart data={[{ name: 'appointments', ...Object.fromEntries(rows.map((r) => [r.status, r.count])) }]} layout="vertical">
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" hide />
          <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" hideLabel />} />
          {rows.map((row) => (
            <Bar
              key={row.status}
              dataKey={row.status}
              stackId="status"
              fill={`var(--color-${row.status})`}
              radius={4}
            />
          ))}
        </BarChart>
      </ChartContainer>
      <ul className="flex flex-col gap-2.5">
        {rows.map((row) => (
          <li key={row.status} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: STATUS_COLORS[row.status as AppointmentStatus] ?? 'var(--chart-5)' }}
                aria-hidden="true"
              />
              {STATUS_LABELS[row.status] ?? row.status}
            </span>
            <span className="font-semibold tabular">
              {row.count}
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                {Math.round((row.count / total) * 100)}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
