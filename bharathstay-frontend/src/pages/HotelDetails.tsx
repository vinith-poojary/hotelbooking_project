/**
 * pages/HotelDetails.tsx
 * Hotel detail page with gallery, info, amenities, map, and rooms.
 * Enhancement: adds a date selector and per-room availability badges (Available / Only X left / Sold out)
 * using the existing booking store's getAvailability() logic.
 */

import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import Gallery from '../components/Gallery'
import Amenities from '../components/Amenities'
import RatingStars from '../components/RatingStars'
import FavoriteButton from '../components/FavoriteButton'
import { formatINR, cityState } from '../utils/format'
import ReviewForm from '../components/reviews/ReviewForm'
import ReviewList from '../components/reviews/ReviewList'
import { useReviewStore } from '../store/reviewStore'
import MapCard from '../components/MapCard'
import { useBookingStore } from '../store/bookingStore'
import { validDateRange } from '../utils/date'
import { hotelAPI } from '../services/api'
import { toast } from 'sonner'

/** Returns yyyy-mm-dd for today in local time (no TZ surprises). */
function todayStr(): string {
  const d = new Date()
  const off = d.getTimezoneOffset()
  const local = new Date(d.getTime() - off * 60_000)
  return local.toISOString().slice(0, 10)
}

/** Returns yyyy-mm-dd for day after given yyyy-mm-dd string. */
function nextDayStr(dateISO: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return todayStr()
  const d = new Date(dateISO + 'T00:00:00')
  d.setDate(d.getDate() + 1)
  return d.toISOString().slice(0, 10)
}

/**
 * HotelDetails fetches hotel by route id and renders comprehensive info.
 * Now includes a date selector to compute dynamic per-room availability badges.
 */
export default function HotelDetails() {
  const params = useParams()
  const [hotel, setHotel] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Fetch hotel from API
  useEffect(() => {
    const loadHotel = async () => {
      if (!params.id) return
      
      try {
        setLoading(true)
        const response = await hotelAPI.getById(params.id)
        if (response.status === 'SUCCESS' && response.hotel) {
          // Parse images if needed
          const hotelData = {
            ...response.hotel,
            // Explicitly include mapImage to ensure it's not lost
            mapImage: response.hotel.mapImage || '',
            // Ensure rating is a number
            rating: response.hotel.rating ? Number(response.hotel.rating) : 0,
            images: response.hotel.images 
              ? (typeof response.hotel.images === 'string' 
                  ? JSON.parse(response.hotel.images) 
                  : response.hotel.images)
              : [],
            // Ensure hotel-level amenities is an array
            amenities: response.hotel.amenities
              ? (typeof response.hotel.amenities === 'string'
                  ? JSON.parse(response.hotel.amenities)
                  : response.hotel.amenities)
              : [],
            rooms: (response.hotel.rooms || []).map((r: any) => ({
              ...r,
              id: r.id,
              name: r.roomType || r.name,
              pricePerNight: Number(r.pricePerNightINR || r.pricePerNight || 0),
              images: r.images 
                ? (typeof r.images === 'string' 
                    ? JSON.parse(r.images) 
                    : r.images)
                : [],
              amenities: r.amenities 
                ? (typeof r.amenities === 'string' 
                    ? JSON.parse(r.amenities) 
                    : r.amenities)
                : [],
              stock: r.roomCount || 10, // Use roomCount from database, fallback to 10
              capacity: r.capacity || 2,
              description: r.description || ''
            }))
          }
          setHotel(hotelData)
        } else {
          setHotel(null)
        }
      } catch (error) {
        console.error('Error loading hotel:', error)
        toast.error('Failed to load hotel details')
        setHotel(null)
      } finally {
        setLoading(false)
      }
    }

    loadHotel()
  }, [params.id])

  // Derive review stats using a stable slice to avoid infinite re-renders
  const reviews = useReviewStore((s) => s.reviews)
  const { count, avg } = useMemo(() => {
    if (!hotel?.id) return { count: 0, avg: 0 }
    const items = reviews.filter((r) => r.hotelId === hotel.id)
    const count = items.length
    let sum = 0
    for (const it of items) {
      const rr = Math.max(1, Math.min(5, Math.round(it.rating)))
      sum += rr
    }
    const avg = count ? parseFloat((sum / count).toFixed(2)) : 0
    return { count, avg }
  }, [reviews, hotel?.id])

  // Availability date selection state (local to this page)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const minCheckIn = todayStr()
  const minCheckOut = checkIn ? nextDayStr(checkIn) : nextDayStr(minCheckIn)
  const hasValidRange = !!(checkIn && checkOut && validDateRange(checkIn, checkOut))

  // Use server-side availability per room type for cross-user consistency
  const getAvailabilityByRoomType = useBookingStore(s => s.getAvailabilityByRoomType)
  const [availByRoom, setAvailByRoom] = useState<Record<string, number | null>>({})

  // Fetch availability per room type when dates change
  useEffect(() => {
    if (!hotel) return
    if (!(checkIn && checkOut && hasValidRange)) {
      setAvailByRoom({})
      return
    }
    ;(async () => {
      try {
        const entries = await Promise.all(
          (hotel.rooms || []).map(async (r: any) => {
            const booked = await getAvailabilityByRoomType(hotel.id, r.id, checkIn, checkOut)
            const available = Math.max(0, (r.stock || 0) - (booked || 0))
            return [r.id, available] as [string, number]
          })
        )
        setAvailByRoom(Object.fromEntries(entries))
      } catch (e) {
        console.error('Failed to load availability by room', e)
        setAvailByRoom({})
      }
    })()
  }, [hotel, checkIn, checkOut, hasValidRange, getAvailabilityByRoomType])

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
        <p className="mt-4 text-slate-700">Loading hotel details...</p>
      </div>
    )
  }

  if (!hotel) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-slate-700">Hotel not found.</p>
        <Link to="/hotels" className="text-blue-700 underline">
          Back to Hotels
        </Link>
      </div>
    )
  }

  const dynamicRating = count ? avg : hotel.rating

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid gap-8 lg:grid-cols-5">
        {/* Left: Gallery */}
        <div className="lg:col-span-3">
          <Gallery images={hotel.images} alt={hotel.name} />
        </div>

        {/* Right: Key Info */}
        <div className="lg:col-span-2 space-y-4">
          <h1 className="text-2xl font-semibold text-slate-900">{hotel.name}</h1>
          <div className="flex items-center gap-3">
            <RatingStars rating={dynamicRating} />
            <span className="text-sm text-slate-700">{cityState(hotel.city, hotel.state)}</span>
          </div>
          <p className="text-slate-700">{hotel.description}</p>
          <div>
            <h3 className="text-slate-900 font-medium mb-2">Address</h3>
            <p className="text-sm text-slate-700">{hotel.address}</p>
          </div>
          <div>
            <h3 className="text-slate-900 font-medium mb-2">Amenities</h3>
            <Amenities amenities={hotel.amenities || []} />
          </div>
          <div>
            <h3 className="text-slate-900 font-medium mb-2">Location & map</h3>
            <MapCard
              address={hotel.address}
              city={hotel.city}
              state={hotel.state}
              hotelName={hotel.name}
              mapImage={hotel.mapImage}
              mapUrl={hotel.mapUrl}
            />
          </div>
        </div>
      </div>

      {/* Availability Date Selector */}
      <div className="mt-10 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-slate-900">Check availability</h2>
        <p className="text-sm text-slate-700 mt-1">
          Select your dates to see which rooms are available.
        </p>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-700 mb-1">Check-in</label>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => {
                setCheckIn(e.target.value)
                if (checkOut && e.target.value && !validDateRange(e.target.value, checkOut)) {
                  setCheckOut('')
                }
              }}
              min={minCheckIn}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-invalid={!!(checkIn && !validDateRange(checkIn, checkOut || nextDayStr(checkIn)))}
            />
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">Check-out</label>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              min={minCheckOut}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-invalid={!!(checkOut && !validDateRange(checkIn, checkOut))}
            />
          </div>
        </div>
        {!hasValidRange && (
          <p className="mt-2 text-sm text-slate-600">
            Tip: Choose both check-in and check-out dates to reveal availability.
          </p>
        )}
      </div>

      {/* Rooms */}
      <div className="mt-8">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Available room types</h2>
            <div className="text-sm text-slate-700 mt-1">
              Guest reviews:{' '}
              <span className="font-medium text-slate-900">
                {count ? `${dynamicRating.toFixed(1)} / 5` : `${Number(hotel.rating ?? 0).toFixed(1)} / 5`}
              </span>{' '}
              • {count} review{count === 1 ? '' : 's'}
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Available
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" /> Only few left
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-red-500" /> Sold out
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-6 md:grid-cols-2">
          {hotel.rooms.map((room: any) => {
            const stock = room.stock
            // Compute availability only when we have a valid date range
            const available = hasValidRange ? (availByRoom[room.id] ?? null) : null

            /** Renders a colored badge showing availability state. */
            const AvailabilityBadge = () => {
              if (!hasValidRange) {
                return (
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                    Select dates to see availability
                  </span>
                )
              }
              if ((available ?? 0) <= 0) {
                return (
                  <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">
                    Sold out
                  </span>
                )
              }
              if ((available ?? 0) <= 3) {
                return (
                  <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                    Only {available} left
                  </span>
                )
              }
              return (
                <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">
                  Available ({available})
                </span>
              )
            }

            const canBook = !hasValidRange || (available !== null && available > 0)
            const toHref = hasValidRange
              ? `/book/${hotel.id}?roomTypeId=${room.id}&checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}`
              : `/book/${hotel.id}?roomTypeId=${room.id}`

            return (
              <div key={room.id} className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                <div className="aspect-[16/9] w-full bg-slate-100">
                  <img
                    src={room.images[0] || hotel.images[0]}
                    alt={room.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-medium text-slate-900">{room.name}</h3>
                      <p className="text-sm text-slate-600">
                        Up to {room.capacityAdults} adults, {room.capacityChildren} children
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-600">From</p>
                      <p className="text-lg font-semibold text-slate-900">{formatINR(room.pricePerNightINR)}</p>
                      <p className="text-xs text-slate-600">per night</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="pt-2">
                      <Amenities amenities={room.amenities || []} compact />
                    </div>
                    <AvailabilityBadge />
                  </div>

                  <div className="pt-2">
                    {canBook ? (
                      <Link
                        to={toHref}
                        className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-white text-sm font-medium hover:bg-blue-700"
                      >
                        Book Now
                      </Link>
                    ) : (
                      <button
                        disabled
                        className="inline-flex items-center rounded-md bg-slate-200 px-3 py-2 text-slate-600 text-sm font-medium cursor-not-allowed"
                        aria-disabled="true"
                        title="Sold out for selected dates"
                      >
                        Sold out
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Reviews</h2>
            <div className="text-sm text-slate-700">
              Average: <span className="font-medium text-slate-900">{count ? dynamicRating.toFixed(1) : '—'}</span>
            </div>
          </div>
          <div className="mt-4">
            <ReviewList hotelId={hotel.id} />
          </div>
        </div>

        <div className="lg:col-span-1">
          <ReviewForm hotelId={hotel.id} />
        </div>
      </div>
    </div>
  )
}
