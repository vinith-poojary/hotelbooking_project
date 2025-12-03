/**
 * components/admin/AdminReviewsTable.tsx
 * Reviews manager with:
 * - Rating filter (All/1–5)
 * - Verified filter (All/Verified/Unverified)
 * - Text search (author/title)
 * - Row verify/unverify + row delete
 * - Bulk verify, bulk unverify, and bulk delete with confirmation
 * Kept concise and accessible.
 */

import React, { useMemo, useState } from 'react'
import { Trash2, Search, CheckCircle2, XCircle } from 'lucide-react'
import RatingStars from '../RatingStars'
import { useReviewStore } from '../../store/reviewStore'

/** Case-insensitive substring match utility. */
function includesI(hay: string, needle: string) {
  return hay.toLowerCase().includes(needle.toLowerCase())
}

/** Short date format for table display. */
function fmtDate(iso: string) {
  try {
    const d = new Date(iso)
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return iso
  }
}

type VerifiedFilter = 'all' | 'verified' | 'unverified'

/** AdminReviewsTable renders filters, actions, and a compact reviews table. */
export default function AdminReviewsTable() {
  const reviews = useReviewStore((s) => s.reviews)
  const removeReview = useReviewStore((s) => s.removeReview)
  const updateReview = useReviewStore((s) => s.updateReview)

  const [rating, setRating] = useState<number>(0) // 0 = all
  const [vf, setVf] = useState<VerifiedFilter>('all')
  const [q, setQ] = useState<string>('')

  // Selection state
  const [selected, setSelected] = useState<Set<string>>(new Set())

  // Derived filtered list
  const rows = useMemo(() => {
    let list = rating ? reviews.filter((r) => Math.round(r.rating) === rating) : reviews
    if (vf === 'verified') list = list.filter((r) => r.verified)
    if (vf === 'unverified') list = list.filter((r) => !r.verified)
    const query = q.trim()
    if (!query) return list
    return list.filter((r) => includesI(r.author || 'Guest', query) || includesI(r.title, query))
  }, [reviews, rating, q, vf])

  /** Toggle a single row selection by id. */
  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  /** Toggle all visible rows. */
  function toggleAll() {
    setSelected((prev) => {
      if (prev.size === rows.length && rows.length > 0) return new Set()
      return new Set(rows.map((r) => r.id))
    })
  }

  /** Bulk delete with confirm. */
  function onBulkDelete() {
    if (selected.size === 0) return
    if (window.confirm(`Delete ${selected.size} review(s)? This cannot be undone.`)) {
      for (const id of selected) removeReview(id)
      setSelected(new Set())
    }
  }

  /** Bulk verify selected. */
  function onBulkVerify(next: boolean) {
    if (selected.size === 0) return
    for (const id of selected) updateReview(id, { verified: next })
    setSelected(new Set())
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-700" htmlFor="rating-filter">
              Rating
            </label>
            <select
              id="rating-filter"
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              <option value={0}>All</option>
              <option value={5}>5</option>
              <option value={4}>4</option>
              <option value={3}>3</option>
              <option value={2}>2</option>
              <option value={1}>1</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-700" htmlFor="vf-filter">
              Verified
            </label>
            <select
              id="vf-filter"
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={vf}
              onChange={(e) => setVf(e.target.value as VerifiedFilter)}
            >
              <option value="all">All</option>
              <option value="verified">Verified</option>
              <option value="unverified">Unverified</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search author or title"
              className="w-64 rounded-md border border-slate-300 pl-8 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Search reviews"
            />
          </div>
          <button
            onClick={() => onBulkVerify(true)}
            disabled={selected.size === 0}
            className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            title="Mark selected as verified"
          >
            <CheckCircle2 className="h-4 w-4" /> Verify
          </button>
          <button
            onClick={() => onBulkVerify(false)}
            disabled={selected.size === 0}
            className="inline-flex items-center gap-2 rounded-md bg-amber-600 px-3 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
            title="Mark selected as unverified"
          >
            <XCircle className="h-4 w-4" /> Unverify
          </button>
          <button
            onClick={onBulkDelete}
            disabled={selected.size === 0}
            className="inline-flex items-center gap-2 rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            title="Delete selected"
          >
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-slate-700">
            <tr className="border-b border-slate-200">
              <th className="px-3 py-2 text-left">
                <input
                  type="checkbox"
                  aria-label="Select all"
                  checked={rows.length > 0 && selected.size === rows.length}
                  onChange={toggleAll}
                />
              </th>
              <th className="px-3 py-2 text-left">Rating</th>
              <th className="px-3 py-2 text-left">Title</th>
              <th className="px-3 py-2 text-left">Author</th>
              <th className="px-3 py-2 text-left">Date</th>
              <th className="px-3 py-2 text-left">Verified</th>
              <th className="px-3 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-slate-200 last:border-0">
                <td className="px-3 py-2 align-middle">
                  <input
                    type="checkbox"
                    aria-label={`Select review ${r.id}`}
                    checked={selected.has(r.id)}
                    onChange={() => toggle(r.id)}
                  />
                </td>
                <td className="px-3 py-2 align-middle">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900">{Math.round(r.rating)}</span>
                    <RatingStars rating={r.rating} />
                  </div>
                </td>
                <td className="px-3 py-2 align-middle text-slate-900">{r.title}</td>
                <td className="px-3 py-2 align-middle text-slate-700">{r.author || 'Guest'}</td>
                <td className="px-3 py-2 align-middle text-slate-700">{fmtDate(r.createdAt)}</td>
                <td className="px-3 py-2 align-middle">
                  {r.verified ? (
                    <span className="inline-flex items-center rounded-full bg-green-100 text-green-800 px-2 py-0.5 text-xs">
                      Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-slate-100 text-slate-700 px-2 py-0.5 text-xs">
                      Unverified
                    </span>
                  )}
                </td>
                <td className="px-3 py-2 align-middle">
                  <div className="flex items-center gap-2">
                    {r.verified ? (
                      <button
                        onClick={() => updateReview(r.id, { verified: false })}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-200 px-2 py-1 text-xs text-amber-700 hover:bg-amber-50"
                        aria-label="Mark unverified"
                        title="Mark unverified"
                      >
                        <XCircle className="h-4 w-4" /> Unverify
                      </button>
                    ) : (
                      <button
                        onClick={() => updateReview(r.id, { verified: true })}
                        className="inline-flex items-center gap-1 rounded-md border border-emerald-200 px-2 py-1 text-xs text-emerald-700 hover:bg-emerald-50"
                        aria-label="Mark verified"
                        title="Mark verified"
                      >
                        <CheckCircle2 className="h-4 w-4" /> Verify
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (window.confirm('Delete this review? This cannot be undone.')) {
                          removeReview(r.id)
                          setSelected((prev) => {
                            const next = new Set(prev)
                            next.delete(r.id)
                            return next
                          })
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                      aria-label="Delete review"
                      title="Delete review"
                    >
                      <Trash2 className="h-4 w-4" /> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-slate-600">
                  No reviews match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
