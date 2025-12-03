/**
 * components/reviews/ReviewList.tsx
 * Renders reviews with rating filter and breakdown. Uses stable slice selection to avoid re-render loops.
 */

import React, { useMemo, useState, useEffect } from 'react'
import { useReviewStore } from '../../store/reviewStore'
import RatingBreakdown, { RatingDist } from './RatingBreakdown'
import RatingStars from '../RatingStars'
import { Trash2 } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

interface Props {
  /** Hotel id to filter reviews. */
  hotelId: string
}

/** Formats date to a short readable label. */
function fmtDate(iso: string) {
  try {
    const d = new Date(iso)
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return iso
  }
}

/** ReviewList shows filterable reviews and a breakdown sidebar/header. */
export default function ReviewList({ hotelId }: Props) {
  const [ratingFilter, setRatingFilter] = useState<number>(0) // 0 = all
  // Select the stable slice; derive below with useMemo to prevent selector churn.
  const reviews = useReviewStore((s) => s.reviews)
  const getReviewsByHotel = useReviewStore((s) => s.getReviewsByHotel)
  const removeReview = useReviewStore((s) => s.removeReview)

  // Load reviews when component mounts or hotelId changes
  useEffect(() => {
    getReviewsByHotel(hotelId);
  }, [hotelId, getReviewsByHotel]);

  const currentUserName = useAuthStore(
    (s) =>
      s.currentUser?.name ??
      (s as any).user?.name ??
      (s as any).user?.displayName ??
      (s as any).profile?.name ??
      ''
  )
  // Determine if current user has admin privileges using common shapes and flags
  const isAdmin = useAuthStore((s) => {
    const role =
      (s as any).currentUser?.role ??
      (s as any).user?.role ??
      (s as any).profile?.role
    const roles =
      (s as any).currentUser?.roles ??
      (s as any).user?.roles ??
      (s as any).profile?.roles
    const flag =
      (s as any).currentUser?.isAdmin ??
      (s as any).user?.isAdmin ??
      (s as any).profile?.isAdmin
    return flag === true || role === 'admin' || (Array.isArray(roles) && roles.includes('admin'))
  })

  /** All reviews for this hotel, newest first. */
  const allReviews = useMemo(() => {
    return reviews
      .filter((r) => r.hotelId === hotelId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [reviews, hotelId])

  /** Derived stats and distribution. */
  const stats = useMemo(() => {
    const dist: RatingDist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    let sum = 0
    for (const r of allReviews) {
      // Clamp rating and count
      const rr = Math.max(1, Math.min(5, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5
      dist[rr] += 1
      sum += rr
    }
    const count = allReviews.length
    const avg = count ? parseFloat((sum / count).toFixed(2)) : 0
    return { dist, count, avg }
  }, [allReviews])

  const filtered = useMemo(() => {
    if (!ratingFilter) return allReviews
    return allReviews.filter((r) => Math.round(r.rating) === ratingFilter)
  }, [allReviews, ratingFilter])

  return (
    <div className="space-y-4">
      {/* Header with breakdown and filter */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="text-lg font-semibold text-slate-900">
            {stats.count ? `${stats.avg.toFixed(1)} / 5` : 'No reviews yet'}
          </div>
          {stats.count > 0 && <RatingStars rating={stats.avg} />}
          <div className="text-sm text-slate-700">{stats.count} review{stats.count === 1 ? '' : 's'}</div>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm text-slate-700">Filter</label>
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(Number(e.target.value))}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Filter by rating"
          >
            <option value={0}>All ratings</option>
            <option value={5}>5 stars</option>
            <option value={4}>4 stars</option>
            <option value={3}>3 stars</option>
            <option value={2}>2 stars</option>
            <option value={1}>1 star</option>
          </select>
        </div>
      </div>

      {/* Breakdown bars */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <RatingBreakdown dist={stats.dist} total={stats.count} />
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map((r) => (
          <div key={r.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-blue-600 text-white grid place-items-center text-sm font-semibold">
                  {r.author.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900">{r.author || 'Guest'}</span>
                    {r.verified && (
                      <span className="inline-flex items-center rounded-full bg-green-100 text-green-800 px-2 py-0.5 text-xs">
                        Verified stay
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600">{fmtDate(r.createdAt)}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <RatingStars rating={r.rating} />
                {(isAdmin ||
                  (currentUserName &&
                    r.author.trim().toLowerCase() === currentUserName.trim().toLowerCase())) && (
                  <button
                    onClick={() => {
                      if (window.confirm('Delete this review? This cannot be undone.')) {
                        removeReview(r.id)
                      }
                    }}
                    className="inline-flex items-center justify-center rounded-md border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                    aria-label="Delete review"
                    title={isAdmin ? 'Admin: delete review' : 'Delete review'}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-2">
              <h4 className="font-medium text-slate-900">{r.title}</h4>
              <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">{r.comment}</p>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-sm text-slate-600 text-center py-6">No reviews match this filter.</div>
        )}
      </div>
    </div>
  )
}