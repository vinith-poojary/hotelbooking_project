/**
 * components/reviews/RatingBreakdown.tsx
 * Visual bars for rating distribution (5 → 1).
 */

import React from 'react'

/** Distribution dictionary for 1..5 stars. */
export type RatingDist = Record<1 | 2 | 3 | 4 | 5, number>

interface Props {
  /** Star distribution. */
  dist: RatingDist
  /** Total count across all stars. */
  total: number
}

/** RatingBreakdown renders simple progress bars with clear contrast. */
export default function RatingBreakdown({ dist, total }: Props) {
  const items: Array<{ label: 1 | 2 | 3 | 4 | 5; value: number }> = [
    { label: 5, value: dist[5] },
    { label: 4, value: dist[4] },
    { label: 3, value: dist[3] },
    { label: 2, value: dist[2] },
    { label: 1, value: dist[1] },
  ]

  return (
    <div className="space-y-2">
      {items.map(({ label, value }) => {
        const pct = total > 0 ? Math.round((value / total) * 100) : 0
        return (
          <div key={label} className="flex items-center gap-3">
            <span className="w-8 text-xs text-slate-700">{label}★</span>
            <div className="flex-1 h-2 rounded bg-slate-200">
              <div
                className="h-2 rounded bg-blue-600"
                style={{ width: `${pct}%` }}
                aria-label={`${label} stars ${pct}%`}
              />
            </div>
            <span className="w-10 text-right text-xs text-slate-700">{value}</span>
          </div>
        )
      })}
    </div>
  )
}