/**
 * components/admin/RatingsOverTimeChart.tsx
 * Bar chart showing average review rating per month over a rolling window.
 */

import React, { useMemo } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { useReviewStore } from '../../store/reviewStore'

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

/** RatingsOverTimeChart shows a bar chart of average monthly rating (1–5). */
export default function RatingsOverTimeChart({ months }: Props) {
  const reviews = useReviewStore((s) => s.reviews)

  const data = useMemo(() => {
    const keys = lastNMonthsKeys(months)
    const sums = new Map(keys.map((k) => [k, { sum: 0, count: 0 }]))
    for (const r of reviews) {
      const d = new Date(r.createdAt)
      if (Number.isNaN(d.getTime())) continue
      const k = ymKey(d)
      if (sums.has(k)) {
        const rr = Math.max(1, Math.min(5, Math.round(r.rating)))
        const cur = sums.get(k)!
        cur.sum += rr
        cur.count += 1
      }
    }
    return keys.map((k) => {
      const v = sums.get(k)!
      const avg = v.count ? parseFloat((v.sum / v.count).toFixed(2)) : 0
      return { key: k, label: labelFor(k), avg }
    })
  }, [reviews, months])

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" stroke="#475569" />
          <YAxis domain={[0, 5]} allowDecimals={true} stroke="#475569" />
          <Tooltip formatter={(v: number) => [v.toFixed(2), 'Avg rating']} />
          <Bar dataKey="avg" fill="#0ea5e9" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
