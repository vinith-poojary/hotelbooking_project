/**
 * pages/AdminPanel.tsx
 * Admin panel with internal tabs: Dashboard, Bookings, and Reviews.
 * - Dashboard: KPIs computed from stores + charts with range selector.
 * - Bookings: Read-only table with search, status filter, CSV export, pagination.
 * - Reviews: Moderation table (filter, search, verify/unverify, delete, bulk actions).
 * Updated: Added revenue tracking and improved mobile responsiveness.
 */

import React, { useEffect, useMemo, useState } from 'react'
import { Activity, ClipboardList, Star, Wallet, TrendingUp } from 'lucide-react'
import { useReviewStore } from '../store/reviewStore'
import { useBookingStore } from '../store/bookingStore'
import AdminStatCard from '../components/admin/AdminStatCard'
import AdminReviewsTable from '../components/admin/AdminReviewsTable'
import BookingsOverTimeChart from '../components/admin/BookingsOverTimeChart'
import RatingsOverTimeChart from '../components/admin/RatingsOverTimeChart'
import IncomeOverTimeChart from '../components/admin/IncomeOverTimeChart'
import RevenueOverTimeChart from '../components/admin/RevenueOverTimeChart'
import AdminBookingsTable from '../components/admin/AdminBookingsTable'
import AdminHotelsTable from '../components/admin/AdminHotelsTable'
import { formatINR } from '../utils/format'

type TabKey = 'dashboard' | 'bookings' | 'reviews' | 'hotels'

/** AdminPanel renders the admin layout shell and tabbed sections. */
export default function AdminPanel() {
  const bookings = useBookingStore((s) => s.bookings)
  const reviews = useReviewStore((s) => s.reviews)
  const fetchAllBookings = useBookingStore((s) => s.getBookings)
  const fetchAllReviews = useReviewStore((s) => s.getAllReviews)

  // KPI derivations (all time)
  const { totalBookings, paidBookings, totalReviews, avgRating, totalRevenue, platformIncome } = useMemo(() => {
    const totalBookings = bookings.length
    const paidBookings = bookings.filter(
      (b: any) => b?.status === 'paid' || b?.status === 'checked-in' || b?.status === 'checked-out'
    ).length
    const totalReviews = reviews.length
    const avgRating =
      totalReviews === 0
        ? 0
        : parseFloat(
            (
              reviews.reduce((acc: number, r: any) => acc + Math.max(1, Math.min(5, Math.round(r?.rating ?? 0))), 0) /
              totalReviews
            ).toFixed(2)
          )
    
    const paidBookingsList = bookings.filter(
      (b: any) => b?.status === 'paid' || b?.status === 'checked-in' || b?.status === 'checked-out'
    )

    // Calculate total revenue from paid bookings
    const totalRevenue = paidBookingsList.reduce((sum: number, b: any) => {
      const price = Number(b.totalPriceINR || b.total || 0)
      return sum + (isNaN(price) ? 0 : price)
    }, 0)

    // Calculate platform income (service fees) from paid bookings
    const platformIncome = paidBookingsList.reduce((sum: number, b: any) => {
      const fee = Number(b.serviceFee || b.serviceFeeINR || 0)
      return sum + (isNaN(fee) ? 0 : fee)
    }, 0)

    return { totalBookings, paidBookings, totalReviews, avgRating, totalRevenue, platformIncome }
  }, [bookings, reviews])

  const [tab, setTab] = useState<TabKey>('dashboard')

  // Charts range selector (affects only charts, not KPIs)
  const [months, setMonths] = useState<6 | 12 | 24>(6)

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-slate-900">Admin Panel</h1>
        <p className="text-slate-700">Manage bookings and reviews, and view key performance indicators.</p>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex items-center gap-2 border-b border-slate-200 overflow-x-auto">
        <button
          onClick={() => setTab('dashboard')}
          className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap ${
            tab === 'dashboard'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-700 hover:text-slate-900'
          }`}
          aria-current={tab === 'dashboard' ? 'page' : undefined}
        >
          Dashboard
        </button>
        <button
          onClick={() => setTab('bookings')}
          className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap ${
            tab === 'bookings'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-700 hover:text-slate-900'
          }`}
          aria-current={tab === 'bookings' ? 'page' : undefined}
        >
          Bookings
        </button>
        <button
          onClick={() => setTab('reviews')}
          className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap ${
            tab === 'reviews'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-700 hover:text-slate-900'
          }`}
          aria-current={tab === 'reviews' ? 'page' : undefined}
        >
          Reviews
        </button>
        <button
          onClick={() => setTab('hotels')}
          className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap ${
            tab === 'hotels'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-700 hover:text-slate-900'
          }`}
          aria-current={tab === 'hotels' ? 'page' : undefined}
        >
          Hotels
        </button>
      </div>

      {/* Content */}
  {/* Initial data fetch for admin tables */}
  <DataBootstrap onInit={() => { fetchAllBookings(); fetchAllReviews(); }} />

      {tab === 'dashboard' && (
        <section className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard
              title="Total bookings"
              value={totalBookings.toString()}
              description="All time"
              icon={<Activity className="h-5 w-5 text-blue-600" />}
            />
            <AdminStatCard
              title="Paid/Active"
              value={paidBookings.toString()}
              description="Paid, checked-in, checked-out"
              icon={<Wallet className="h-5 w-5 text-emerald-600" />}
            />
            <AdminStatCard
              title="Total Revenue"
              value={formatINR(totalRevenue)}
              description="From paid bookings"
              icon={<TrendingUp className="h-5 w-5 text-green-600" />}
            />
            <AdminStatCard
              title="Platform Income"
              value={formatINR(platformIncome)}
              description="Service fees collected"
              icon={<Wallet className="h-5 w-5 text-blue-600" />}
            />
            <AdminStatCard
              title="Total reviews"
              value={totalReviews.toString()}
              description="User-submitted"
              icon={<ClipboardList className="h-5 w-5 text-slate-700" />}
            />
            <AdminStatCard
              title="Average rating"
              value={avgRating.toFixed(2)}
              description="Across all reviews"
              icon={<Star className="h-5 w-5 text-amber-500" />}
            />
          </div>

          <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-medium text-slate-900">Trends</h2>
              <div className="inline-flex overflow-hidden rounded-md border border-slate-200">
                <button
                  onClick={() => setMonths(6)}
                  className={`px-3 py-1.5 text-sm ${
                    months === 6 ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                  aria-pressed={months === 6}
                >
                  6M
                </button>
                <button
                  onClick={() => setMonths(12)}
                  className={`px-3 py-1.5 text-sm ${
                    months === 12 ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                  aria-pressed={months === 12}
                >
                  12M
                </button>
                <button
                  onClick={() => setMonths(24)}
                  className={`px-3 py-1.5 text-sm ${
                    months === 24 ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                  aria-pressed={months === 24}
                >
                  24M
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-6 lg:grid-cols-2">
              <div>
                <h3 className="text-sm font-medium text-slate-700">Bookings over time</h3>
                <BookingsOverTimeChart months={months} />
              </div>
              <div>
                <h3 className="text-sm font-medium text-slate-700">Average rating over time</h3>
                <RatingsOverTimeChart months={months} />
              </div>
              <div>
                <h3 className="text-sm font-medium text-slate-700">Total revenue over time</h3>
                <RevenueOverTimeChart months={months} />
              </div>
              <div>
                <h3 className="text-sm font-medium text-slate-700">Platform income over time</h3>
                <IncomeOverTimeChart months={months} />
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-medium text-slate-900">What's next</h2>
            <ul className="mt-3 list-disc pl-5 text-slate-700 text-sm space-y-1">
              <li>Use the Reviews tab to moderate content (filter, verify/unverify, delete, bulk actions).</li>
              <li>Use the Bookings tab to search, filter, and export booking records.</li>
              <li>Add Users and Hotels management in future iterations.</li>
            </ul>
            <div className="mt-4 flex gap-2 flex-wrap">
              <button
                onClick={() => setTab('bookings')}
                className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-white text-sm font-medium hover:bg-blue-700"
              >
                Go to Bookings
              </button>
              <button
                onClick={() => setTab('reviews')}
                className="inline-flex items-center rounded-md border border-slate-300 px-4 py-2 text-slate-800 text-sm font-medium hover:bg-slate-50"
              >
                Go to Reviews
              </button>
            </div>
          </div>
        </section>
      )}

      {tab === 'bookings' && (
        <section className="mt-6">
          <AdminBookingsTable />
        </section>
      )}

      {tab === 'reviews' && (
        <section className="mt-6">
          <AdminReviewsTable />
        </section>
      )}

      {tab === 'hotels' && (
        <section className="mt-6">
          <AdminHotelsTable />
        </section>
      )}
    </div>
  )
}

// Helper component to run an effect on mount without altering AdminPanel structure
function DataBootstrap({ onInit }: { onInit: () => void }) {
  useEffect(() => { onInit(); }, [])
  return null
}