'use client'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

interface ChartDataItem {
  month: string
  value: number
}

interface Props {
  data: (number | ChartDataItem)[]
  color?: string
  label?: string
  /** Unit shown in the tooltip, e.g. "TND". Leave empty for counts. */
  unit?: string
  /** Shown instead of the chart while every value is zero. */
  emptyText?: string
}

export function DashboardChart({
  data,
  color = '#11606E',
  label = 'Earnings',
  unit = '',
  emptyText = 'Nothing to chart yet. This fills in after your first completed order.',
}: Props) {
  // Plot exactly the months we were given (the page sends the last 6), so the
  // axis never repeats or invents months.
  const chartData = data.map((item, i) => {
    if (typeof item === 'number') return { month: MONTHS[i % 12], value: item }
    return { month: item.month, value: Number(item.value || 0) }
  })
  const isEmpty = chartData.every(d => !d.value)
  const gradId = `grad-${color.replace('#', '')}`

  return (
    <div className="h-64 rounded-card border border-ast-muted bg-white p-6">
      <h3 className="font-heading text-[15px] font-semibold text-ast-ink mb-4">{label}</h3>
      {isEmpty ? (
        <div className="flex h-[calc(100%-2.5rem)] flex-col items-center justify-center rounded-control bg-ast-surface text-center px-6">
          <svg aria-hidden="true" viewBox="0 0 120 32" className="mb-3 h-8 w-28 text-ast-light">
            <path d="M2 28 L30 22 L58 24 L86 12 L118 4" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" />
          </svg>
          <p className="max-w-[30ch] text-sm text-ast-gray">{emptyText}</p>
        </div>
      ) : (
        <div className="w-full h-[calc(100%-2.5rem)]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#E2E8E7" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#4B5C5C' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#4B5C5C' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#0B4A55', border: 'none', borderRadius: 10, color: '#fff', fontSize: 12 }}
                formatter={(value: any) => [`${Number(value ?? 0).toLocaleString()}${unit ? ` ${unit}` : ''}`, label]}
              />
              <Area
                type="monotone" dataKey="value" stroke={color} strokeWidth={2}
                fill={`url(#${gradId})`}
                animationDuration={900} animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
