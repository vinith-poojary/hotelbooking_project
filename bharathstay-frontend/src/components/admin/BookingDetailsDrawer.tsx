/**
 * components/admin/BookingDetailsDrawer.tsx
 * Right-side drawer with read-only booking details (hotel, guest, dates, totals, add-ons).
 * - Uses Radix Dialog styled as a sheet.
 * - Defensive rendering for unknown/optional fields.
 */

import * as React from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'

/** Minimal shape we expect for a booking. */
export interface Booking {
  id?: string
  hotelId?: string
  hotelName?: string
  guestName?: string
  email?: string
  phone?: string
  status?: string
  total?: number
  totalPriceINR?: number
  currency?: string
  checkIn?: string | Date
  checkOut?: string | Date
  createdAt?: string | Date
  nights?: number
  rooms?: number
  adults?: number
  children?: number
  addOns?: Array<{ name?: string; price?: number; priceINR?: number; unit?: number }>
  meta?: Record<string, any>
}

/** Props for BookingDetailsDrawer. */
export interface BookingDetailsDrawerProps {
  booking: Booking | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Formats a date safely. */
function fmtDate(d?: string | Date): string {
  if (!d) return '—'
  const dt = typeof d === 'string' ? new Date(d) : d
  if (Number.isNaN(dt.getTime())) return '—'
  return dt.toLocaleDateString()
}

/** Formats currency safely. */
function fmtMoney(n?: number, currency = 'USD'): string {
  if (typeof n !== 'number' || Number.isNaN(n)) return '—'
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(n)
  } catch {
    return `$${n.toFixed(2)}`
  }
}

/**
 * BookingDetailsDrawer
 * A sheet-like dialog presenting primary and secondary booking data.
 */
export default function BookingDetailsDrawer({ booking, open, onOpenChange }: BookingDetailsDrawerProps) {
  const b = booking || {}

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content className="fixed right-0 top-0 z-50 h-full w-[92vw] max-w-lg translate-x-0 bg-white shadow-2xl focus:outline-none">
          <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
            <Dialog.Title className="text-base font-semibold text-slate-900">
              Booking {b.id ? `#${b.id}` : ''}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                aria-label="Close"
                className="rounded p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <div className="h-[calc(100%-56px)] overflow-y-auto p-4">
            {/* Primary details */}
            <section className="rounded-lg border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-medium text-slate-900">Overview</h3>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-slate-500">Hotel</dt>
                  <dd className="text-slate-900">{b.hotelName || '—'}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Status</dt>
                  <dd className="text-slate-900">{b.status || '—'}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Check-in</dt>
                  <dd className="text-slate-900">{fmtDate(b.checkIn)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Check-out</dt>
                  <dd className="text-slate-900">{fmtDate(b.checkOut)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Nights</dt>
                  <dd className="text-slate-900">{typeof b.nights === 'number' ? b.nights : '—'}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Total</dt>
                  <dd className="text-slate-900">{fmtMoney(b.totalPriceINR || b.total, b.currency || 'INR')}</dd>
                </div>
              </dl>
            </section>

            {/* Guest */}
            <section className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-medium text-slate-900">Guest</h3>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-slate-500">Name</dt>
                  <dd className="text-slate-900">{b.guestName || '—'}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Email</dt>
                  <dd className="text-slate-900">{b.email || '—'}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-500">Party</dt>
                  <dd className="text-slate-900">
                    {typeof b.adults === 'number' ? `${b.adults} adults` : '—'}
                    {typeof b.children === 'number' ? `, ${b.children} children` : ''}
                    {typeof b.rooms === 'number' ? `, ${b.rooms} rooms` : ''}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
