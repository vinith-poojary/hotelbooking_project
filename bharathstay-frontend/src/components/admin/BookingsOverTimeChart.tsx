/**
 * components/admin/BookingsOverTimeChart.tsx
 * Area chart displaying monthly bookings count over a rolling window.
 * Uses booking check-in date (yyyy-mm-dd) as the time reference.
 */

import React, { useMemo } from 'react'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { useBookingStore } from '../../store/bookingStore'

/** Builds a YYYY-MM label from a Date. */
function ymKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

/** Returns an array of month keys for the last N months, oldest first. */
function lastNMonthsKeys(n: number): string[] {
  const keys: string[] = []
  const cur = new Date()
  cur.setDate(1)
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(cur)
    d.setMonth(cur.getMonth() - i)
    keys.push(ymKey(d))
  }
  return keys
}

/** Formats a YYYY-MM key to a readable label. */
function labelFor(key: string) {
  const [y, m] = key.split('-').map((v) => parseInt(v, 10))
  const d = new Date(y, (m || 1) - 1, 1)
  return d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' })
}

interface Props {
  /** Number of months to show (rolling window). */
  months: number
}

/** BookingsOverTimeChart shows an area chart of bookings per month. */
export default function BookingsOverTimeChart({ months }: Props) {
  const bookings = useBookingStore((s) => s.bookings)

  const data = useMemo(() => {
    const keys = lastNMonthsKeys(months)
    const counts = new Map(keys.map((k) => [k, 0]))
    for (const b of bookings) {
      if (!b.checkIn) continue
      const d = new Date(b.checkIn) // checkIn is yyyy-mm-dd
      if (Number.isNaN(d.getTime())) continue
      const k = ymKey(d)
      if (counts.has(k)) {
        counts.set(k, (counts.get(k) || 0) + 1)
      }
    }
    return keys.map((k) => ({ key: k, label: labelFor(k), bookings: counts.get(k) || 0 }))
  }, [bookings, months])

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorBk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" stroke="#475569" />
          <YAxis allowDecimals={false} stroke="#475569" />
          <Tooltip formatter={(v: number) => [`${v} booking${v === 1 ? '' : 's'}`, 'Bookings']} />
          <Area type="monotone" dataKey="bookings" stroke="#2563eb" fillOpacity={1} fill="url(#colorBk)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
