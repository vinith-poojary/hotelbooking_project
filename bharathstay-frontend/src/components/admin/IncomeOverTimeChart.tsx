/**
 * components/admin/IncomeOverTimeChart.tsx
 * Area chart displaying monthly platform income (service fees) over a rolling window.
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

/** IncomeOverTimeChart shows an area chart of service fee income per month. */
export default function IncomeOverTimeChart({ months }: Props) {
  const bookings = useBookingStore((s) => s.bookings)

  const data = useMemo(() => {
    const keys = lastNMonthsKeys(months)
    const income = new Map(keys.map((k) => [k, 0]))
    
    // Sum service fees by month (based on check-in date)
    for (const b of bookings) {
      // Only count paid/active bookings
      if (!['paid', 'checked-in', 'checked-out'].includes(b.status)) continue
      if (!b.checkIn) continue
      
      const d = new Date(b.checkIn)
      if (Number.isNaN(d.getTime())) continue
      
      const k = ymKey(d)
      if (income.has(k)) {
        const fee = Number((b as any).serviceFee || (b as any).serviceFeeINR || 0)
        if (!isNaN(fee)) {
          income.set(k, (income.get(k) || 0) + fee)
        }
      }
    }
    
    return keys.map((k) => ({ 
      key: k, 
      label: labelFor(k), 
      income: Math.round(income.get(k) || 0)
    }))
  }, [bookings, months])

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#16a34a" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" stroke="#475569" />
          <YAxis stroke="#475569" />
          <Tooltip 
            formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Service Fee Income']}
            labelStyle={{ color: '#1e293b' }}
          />
          <Area 
            type="monotone" 
            dataKey="income" 
            stroke="#16a34a" 
            fillOpacity={1} 
            fill="url(#colorIncome)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
