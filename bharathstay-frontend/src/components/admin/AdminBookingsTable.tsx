/**
 * components/admin/AdminBookingsTable.tsx
 * Admin bookings table with:
 * - Search (ID, guest, hotel), dynamic status filter.
 * - CSV export of filtered rows.
 * - Pagination.
 * - Row actions: View (details drawer), inline Status change (with confirm dialog).
 * Implementation is defensive to suit varying store shapes.
 */

import * as React from 'react'
import { useMemo, useState } from 'react'
import { Download, Eye, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { useBookingStore } from '../../store/bookingStore'
import BookingDetailsDrawer, { Booking } from './BookingDetailsDrawer'
import ConfirmDialog from './ConfirmDialog'
import { toast } from 'sonner'

/** Extracts a primitive string safely. */
function s(v: unknown, fallback = '—'): string {
  if (v == null) return fallback
  if (typeof v === 'string') return v
  if (typeof v === 'number') return String(v)
  return fallback
}

/** Parses a date safely. */
function toDate(d: unknown): Date | null {
  if (!d) return null
  if (d instanceof Date) return Number.isNaN(d.getTime()) ? null : d
  const dt = new Date(String(d))
  return Number.isNaN(dt.getTime()) ? null : dt
}

/** Formats short date. */
function fmtDate(d: unknown): string {
  const dt = toDate(d)
  return dt ? dt.toLocaleDateString() : '—'
}

/** Computes nights between two dates (ceil). */
function nightsBetween(checkIn: unknown, checkOut: unknown): number | null {
  const a = toDate(checkIn)
  const b = toDate(checkOut)
  if (!a || !b) return null
  const ms = b.getTime() - a.getTime()
  if (ms <= 0) return 0
  return Math.round(ms / (1000 * 60 * 60 * 24))
}

/** Money format utility. */
function money(n: unknown, currency = 'INR'): string {
  if (typeof n !== 'number' || Number.isNaN(n)) return '—'
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(n)
  } catch {
    return `₹${n.toFixed(2)}`
  }
}

/** Status list (union-like). */
const ALL_STATUSES = ['pending', 'paid', 'checked-in', 'checked-out', 'cancelled', 'refunded'] as const
type Status = (typeof ALL_STATUSES)[number]

/** Allowed next status transitions. */
function getNextStatuses(curr: string | undefined): Status[] {
  switch (curr) {
    case 'pending':
      return ['paid', 'cancelled']
    case 'paid':
      return ['checked-in', 'refunded']
    case 'checked-in':
      return ['checked-out']
    default:
      return []
  }
}

/** Returns a colored badge class for a given status. */
function badgeClass(st?: string): string {
  const base = 'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium'
  switch (st) {
    case 'pending':
      return `${base} bg-amber-100 text-amber-800`
    case 'paid':
      return `${base} bg-emerald-100 text-emerald-800`
    case 'checked-in':
      return `${base} bg-blue-100 text-blue-800`
    case 'checked-out':
      return `${base} bg-slate-100 text-slate-800`
    case 'cancelled':
      return `${base} bg-rose-100 text-rose-800`
    case 'refunded':
      return `${base} bg-violet-100 text-violet-800`
    default:
      return `${base} bg-slate-100 text-slate-800`
  }
}

/** CSV escape and build utilities. */
function csvEscape(v: unknown): string {
  const str = v == null ? '' : String(v)
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function toCSV(rows: any[]): string {
  const headers = [
    'id',
    'hotel',
    'guest',
    'email',
    'status',
    'checkIn',
    'checkOut',
    'nights',
    'total',
    'createdAt',
  ]
  const lines = [headers.join(',')]
  for (const r of rows) {
    const line = [
      csvEscape(r.id),
      csvEscape(r.hotelName),
      csvEscape(r.guestName),
      csvEscape(r.email),
      csvEscape(r.status),
      csvEscape(r.checkInStr),
      csvEscape(r.checkOutStr),
      csvEscape(r.nights),
      csvEscape(r.total),
      csvEscape(r.createdAtStr),
    ].join(',')
    lines.push(line)
  }
  return lines.join('\n')
}

/** Row model used in table rendering/export. */
interface RowModel {
  id: string
  hotelName: string
  guestName: string
  email: string
  status: string
  checkInStr: string
  checkOutStr: string
  nights: number | string
  total: number | string
  createdAtStr: string
  raw: Booking
}

/**
 * AdminBookingsTable
 * Provides search/filter/export pagination and inline status updates with confirmation.
 */
export default function AdminBookingsTable() {
  const bookings = useBookingStore((s: any) => s.bookings || [])

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [active, setActive] = useState<Booking | null>(null)

  // Status change confirmation state
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingChange, setPendingChange] = useState<{ id: string; to: Status } | null>(null)

  // Derive unique statuses dynamically
  const statusOptions = useMemo(() => {
    const set = new Set<string>()
    for (const b of bookings) {
      if (b?.status) set.add(String(b.status))
    }
    // Combine with default known statuses to normalize casing/order
    const merged = [...new Set([...ALL_STATUSES, ...Array.from(set)])]
    return merged
  }, [bookings])

  // Normalized and filtered rows
  const rows = useMemo<RowModel[]>(() => {
    const q = query.trim().toLowerCase()
    const items: RowModel[] = []

    for (const b of bookings as Booking[]) {
      const id = s(b?.id, '')
      const h = s(b?.hotelName, '')
      const g = s(b?.guestName, '')
      const e = s(b?.email, '')
      const st = s(b?.status, '')
      const ci = b?.checkIn
      const co = b?.checkOut
      const created = b?.createdAt

      const checkInStr = fmtDate(ci)
      const checkOutStr = fmtDate(co)
      const nights = nightsBetween(ci, co)
      const total = typeof (b as any)?.totalPriceINR === 'number' ? (b as any).totalPriceINR : (typeof b?.total === 'number' ? b.total : '—')
      const createdAtStr = fmtDate(created)

      const matchQuery =
        !q || id.toLowerCase().includes(q) || h.toLowerCase().includes(q) || g.toLowerCase().includes(q)

      const matchStatus = status === 'all' || st === status

      if (matchQuery && matchStatus) {
        items.push({
          id,
          hotelName: h || '—',
          guestName: g || '—',
          email: e || '—',
          status: st || '—',
          checkInStr,
          checkOutStr,
          nights: nights == null ? '—' : nights,
          total,
          createdAtStr,
          raw: b,
        })
      }
    }
    return items
  }, [bookings, query, status])

  // Pagination
  const pageSize = 10
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize
    return rows.slice(start, start + pageSize)
  }, [rows, page])

  // Handlers
  function openDrawer(b: Booking) {
    setActive(b)
    setDrawerOpen(true)
  }

  function onExportCSV() {
    const csv = toCSV(rows)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bookings_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Exported CSV for current results.')
  }

  function requestStatusChange(id: string, to: Status) {
    setPendingChange({ id, to })
    setConfirmOpen(true)
  }

  function performStatusChange() {
    const change = pendingChange
    if (!change) return
    setConfirmOpen(false)

    try {
      const store = useBookingStore as any
      const state = store.getState?.()
      if (state && typeof state.updateBookingStatus === 'function') {
        state.updateBookingStatus(change.id, change.to)
      } else if (typeof store.setState === 'function') {
        // Fallback: direct state update (Zustand API)
        store.setState((prev: any) => {
          const arr = Array.isArray(prev.bookings) ? prev.bookings : []
          return {
            ...prev,
            bookings: arr.map((b: any) => (b?.id === change.id ? { ...b, status: change.to } : b)),
          }
        })
      } else {
        throw new Error('Store does not expose update methods.')
      }
      toast.success(`Status updated to ${change.to}.`)
    } catch (e) {
      toast.error('Failed to update status.')
      // eslint-disable-next-line no-console
      console.error(e)
    } finally {
      setPendingChange(null)
    }
  }

  // Reset page when query/status change
  React.useEffect(() => {
    setPage(1)
  }, [query, status])

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full max-w-md items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2">
          <Search className="h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by ID, guest, hotel"
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500"
            aria-label="Search bookings"
          />
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="status" className="sr-only">Status filter</label>
          <select
            id="status"
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">All statuses</option>
            {statusOptions.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>

          <button
            onClick={onExportCSV}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-600">ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-600">Hotel</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-600">Guest</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-600">Dates</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-600">Nights</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-600">Total</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-600">Status</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-700">
                  No bookings found.
                </td>
              </tr>
            ) : (
              pageRows.map((r) => {
                const next = getNextStatuses(r.status)
                return (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-sm font-mono text-slate-900">{r.id || '—'}</td>
                    <td className="px-4 py-3 text-sm text-slate-900">{r.hotelName}</td>
                    <td className="px-4 py-3 text-sm text-slate-900">
                      <div className="flex flex-col">
                        <span>{r.guestName}</span>
                        <span className="text-xs text-slate-500">{r.email}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-900">
                      {r.checkInStr} - {r.checkOutStr}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900">{r.nights}</td>
                    <td className="px-4 py-3 text-sm text-slate-900">{money(r.total as any)}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={badgeClass(r.status)}>{r.status}</span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openDrawer(r.raw)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-slate-800 hover:bg-slate-50"
                          aria-label={`View booking ${r.id}`}
                        >
                          <Eye className="h-4 w-4" />
                          View
                        </button>

                        {next.length > 0 ? (
                          <div className="inline-flex items-center gap-2">
                            <label className="sr-only" htmlFor={`status_${r.id}`}>Change status</label>
                            <select
                              id={`status_${r.id}`}
                              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900"
                              defaultValue=""
                              onChange={(e) => {
                                const to = e.target.value as Status
                                if (!to) return
                                requestStatusChange(r.id, to)
                                e.currentTarget.value = ''
                              }}
                            >
                              <option value="">Update status</option>
                              {next.map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </div>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer with pagination and count */}
      <div className="flex items-center justify-between border-t border-slate-200 p-4 text-sm">
        <p className="text-slate-700">{rows.length} result{rows.length === 1 ? '' : 's'}</p>
        <div className="flex items-center gap-2">
          <button
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-3 py-1.5 text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            <ChevronLeft className="h-4 w-4" /> Prev
          </button>
          <span className="text-slate-700">
            Page {page} / {pageCount}
          </span>
          <button
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-3 py-1.5 text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            disabled={page >= pageCount}
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Details drawer */}
      <BookingDetailsDrawer booking={active} open={drawerOpen} onOpenChange={setDrawerOpen} />

      {/* Confirm status change */}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Update booking status?"
        description={
          pendingChange
            ? `This will change status to "${pendingChange.to}". You can not always revert this action.`
            : undefined
        }
        confirmText="Yes, update"
        onConfirm={performStatusChange}
      />
    </div>
  )
}
