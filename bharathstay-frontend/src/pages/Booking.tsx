/**
 * pages/Booking.tsx
 * Booking step: select room type, dates, guests, rooms; shows availability and price.
 * Adds a 5% platform fee in the summary. Enforces strong client-side validation:
 * - Room type is validated against the hotel's catalog.
 * - Check-in min is today; Check-out min is the day after check-in.
 * - Capacity and availability checks remain in place.
 * Update: Integrate hotel-specific pricing for add-ons via catalogForHotel().
 */

import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router';
import QuantityInput from '../components/QuantityInput';
import { formatINR } from '../utils/format';
import { nightsBetween, validDateRange } from '../utils/date';
import { useBookingStore } from '../store/bookingStore';
import { ADD_ONS } from '../data/addOns';
import AddOnsSelector from '../components/AddOnsSelector';
import type { AddOnSelection } from '../utils/addons';
import { calcAddOnsTotal } from '../utils/addons';
import { calcServiceFee, calcGST } from '../utils/pricing';
import { catalogForHotel } from '../data/addOnPricing';
import { hotelAPI } from '../services/api';
import { toast } from 'sonner';

/** Returns yyyy-mm-dd for today in local time. */
function todayStr(): string {
  const d = new Date();
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60_000);
  return local.toISOString().slice(0, 10);
}

/** Returns yyyy-mm-dd for the date after the given yyyy-mm-dd string. */
function nextDayStr(dateISO: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return todayStr();
  const d = new Date(dateISO + 'T00:00:00');
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** Booking page reads hotel, room type from query, and collects details. */
export default function Booking() {
  const params = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();

  const [hotel, setHotel] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const qp = useMemo(() => new URLSearchParams(search), [search]);

  // Fetch hotel from API
  useEffect(() => {
    const loadHotel = async () => {
      if (!params.id) return;
      try {
        setLoading(true);
        const response = await hotelAPI.getById(params.id);
        if (response.status === 'SUCCESS' && response.hotel) {
          const hotelData = {
            ...response.hotel,
            images: response.hotel.images
              ? (typeof response.hotel.images === 'string' ? JSON.parse(response.hotel.images) : response.hotel.images)
              : [],
            amenities: response.hotel.amenities
              ? (typeof response.hotel.amenities === 'string' ? JSON.parse(response.hotel.amenities) : response.hotel.amenities)
              : [],
            addons: (response.hotel.addons || []).map((addon: any) => ({
              id: addon.addon_name.toLowerCase().replace(/\s+/g, '-'),
              name: addon.addon_name,
              description: '',
              priceINR: Number(addon.addon_price || 0),
              billing: addon.billing_type || 'perStay'
            })),
            rooms: (response.hotel.rooms || []).map((r: any) => {
              // Backend provides a single 'capacity' field for total guests.
              // Allow full capacity for both adults and children independently, with combined validation
              const totalCapacity = r.capacity ?? 2;
              return {
                ...r,
                id: r.id,
                name: r.roomType || r.name,
                pricePerNightINR: Number(r.pricePerNightINR || r.pricePerNight || 0),
                images: r.images ? (typeof r.images === 'string' ? JSON.parse(r.images) : r.images) : [],
                amenities: r.amenities ? (typeof r.amenities === 'string' ? JSON.parse(r.amenities) : r.amenities) : [],
                stock: r.stock ?? 10,
                capacity: totalCapacity,
                capacityAdults: totalCapacity,
                capacityChildren: totalCapacity,
              };
            })
          };
          setHotel(hotelData);
        } else {
          setHotel(null);
        }
      } catch (err) {
        console.error('Error loading hotel for booking:', err);
        toast.error('Failed to load hotel for booking');
        setHotel(null);
      } finally {
        setLoading(false);
      }
    };
    loadHotel();
  }, [params.id]);

  // Validate initial room type from query against hotel rooms.
  const initialRoomType = useMemo(() => {
    const q = qp.get('roomTypeId');
    if (!hotel) return '';
    const candidate = hotel.rooms.find((r: any) => r.id === q)?.id;
    return candidate ?? (hotel.rooms[0]?.id ?? '');
  }, [qp, hotel]);

  const [roomTypeId, setRoomTypeId] = useState(initialRoomType);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [rooms, setRooms] = useState(1);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [error, setError] = useState<string | null>(null);
  // Add-ons selections (unit=0 removed before persist)
  const [addOns, setAddOns] = useState<AddOnSelection[]>([]);

  const getAvailability = useBookingStore(s => s.getAvailability);
  const getAvailabilityByRoomType = useBookingStore(s => s.getAvailabilityByRoomType);
  const setOrder = useBookingStore(s => s.setOrder);
  const [remoteBooked, setRemoteBooked] = useState<number>(0);

  useEffect(() => setRoomTypeId(initialRoomType), [initialRoomType]);

  // Fetch server-side availability whenever hotel/dates/roomType change
  useEffect(() => {
    if (hotel && roomTypeId && checkIn && checkOut && validDateRange(checkIn, checkOut)) {
      getAvailabilityByRoomType(hotel.id, roomTypeId, checkIn, checkOut).then(setRemoteBooked);
    }
  }, [hotel, roomTypeId, checkIn, checkOut, getAvailabilityByRoomType]);

  // Compute nights early so hooks below can use it regardless of render path
  const nights = nightsBetween(checkIn, checkOut);

  // Use hotel-specific addons from database, fallback to default ADD_ONS if not available
  const addOnCatalog = useMemo(
    () => hotel?.addons && hotel.addons.length > 0 ? hotel.addons : catalogForHotel(hotel?.id ?? '', ADD_ONS),
    [hotel?.id, hotel?.addons]
  );

  // Add-ons pricing context and total (independent of early returns)
  const addOnsContext = { nights: nights || 0, rooms, guests: adults + children };
  const addOnsTotal = useMemo(
    () => calcAddOnsTotal(addOns, addOnsContext, addOnCatalog),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(addOns), addOnsContext.nights, addOnsContext.rooms, addOnsContext.guests, JSON.stringify(addOnCatalog)]
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
        <p className="mt-4 text-slate-700">Loading booking details...</p>
      </div>
    );
  }

  if (!hotel) {
    return <div className="mx-auto max-w-3xl px-4 py-12 text-center text-slate-700">Hotel not found.</div>;
  }

  const room = hotel.rooms.find((r: any) => r.id === roomTypeId) ?? hotel.rooms[0];
  const perNight = room?.pricePerNightINR ?? 0;
  const stock = room?.stock ?? 0;
  
  // Use server-side booked count for cross-user consistency (room-type specific)
  const available = checkIn && checkOut ? Math.max(0, stock - remoteBooked) : stock;
  const maxRoomsAllowed = Math.max(0, Math.min(available, stock));

  // Compute dynamic max for adults and children based on current selections
  const totalCapacity = (room?.capacity ?? 2) * (rooms || 1);
  const maxAdults = Math.max(1, totalCapacity - children);
  const maxChildren = Math.max(0, totalCapacity - adults);

  // Pricing breakdown (rooms + add-ons)
  const roomSubtotal = (room?.pricePerNightINR ?? 0) * (nights || 0) * rooms;
  const subtotal = roomSubtotal + addOnsTotal;
  const gst = calcGST(subtotal);
  const service = calcServiceFee(subtotal);
  const total = subtotal + service + gst;

  function submit() {
    // Validate input
    setError(null);
    if (!room) return setError('Please choose a room type.');
    if (!checkIn || !checkOut || !validDateRange(checkIn, checkOut)) return setError('Please provide valid check-in and check-out dates.');
    if (rooms < 1) return setError('Please select at least 1 room.');
    if (rooms > available) return setError('Selected rooms exceed current availability.');
    const totalCapacityPerRoom = room.capacity ?? 2;
    const maxTotalGuests = totalCapacityPerRoom * rooms;
    if (adults < 1) return setError('At least 1 adult is required.');
    if (children < 0) return setError('Children cannot be negative.');
    const totalGuests = adults + children;
    if (totalGuests > maxTotalGuests) return setError(`Total guests (${totalGuests}) cannot exceed room capacity (${maxTotalGuests}).`);
    if (nights <= 0) return setError('Stay must be at least 1 night.');

    const addOnsTotalINR = addOnsTotal;
    const subtotalINR = perNight * nights * rooms + addOnsTotalINR;
    const gstINR = calcGST(subtotalINR);
    const serviceFeeINR = calcServiceFee(subtotalINR);
    const totalPriceINR = subtotalINR + serviceFeeINR + gstINR;

    // Save draft order
    setOrder({
      hotelId: hotel!.id,
      roomTypeId: room!.id,
      basePrice: room!.pricePerNightINR, // per-night room price
      rooms,
      adults,
      children,
      guests: { adults, children },
      checkIn,
      checkOut,
      addOns: addOns.filter(a => a.unit > 0),
      addOnsTotalINR,
      subtotalINR,
      gstINR,
      serviceFeeINR,
      totalPriceINR,
    });
    navigate('/payment');
  }

  /**
   * Resets all booking selections to their initial/default state and clears any draft order.
   * Keeps UX predictable by returning to initial room type and default counts.
   */
  function handleClear() {
    setError(null);
    setRoomTypeId(initialRoomType);
    setCheckIn('');
    setCheckOut('');
    setRooms(1);
    setAdults(2);
    setChildren(0);
    setAddOns([]);
    setOrder(null);
  }

  const minCheckIn = todayStr();
  const minCheckOut = checkIn ? nextDayStr(checkIn) : nextDayStr(minCheckIn);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-semibold text-slate-900">Book your stay</h1>
      <p className="text-slate-700 mt-1">{hotel.name}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Selections */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
            <label className="block text-sm text-slate-700">Room type</label>
            <select
              value={roomTypeId}
              onChange={(e) => setRoomTypeId(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-invalid={!room}
            >
              {hotel.rooms.map((r: any) => (
                <option key={r.id} value={r.id}>{r.name} — {formatINR(r.pricePerNightINR)}/night</option>
              ))}
            </select>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-700 mb-1">Check-in</label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => {
                    setCheckIn(e.target.value);
                    if (checkOut && e.target.value && !validDateRange(e.target.value, checkOut)) {
                      setCheckOut(''); // auto-correct if invalid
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <QuantityInput
                label="Rooms"
                value={rooms}
                min={checkIn && checkOut && available === 0 ? 0 : 1}
                max={maxRoomsAllowed}
                onChange={setRooms}
              />
              <QuantityInput label="Adults" value={adults} min={1} max={maxAdults} onChange={setAdults} />
              <QuantityInput label="Children" value={children} min={0} max={maxChildren} onChange={setChildren} />
            </div>

            {checkIn && checkOut && (
              <div className="text-sm text-slate-700 space-y-1">
                <p>
                  Availability: <span className="font-medium">{available}</span> room(s) available out of <span className="font-medium">{stock}</span> total
                </p>
                {available === 0 && (
                  <p className="text-red-600 font-medium">No rooms available for selected dates</p>
                )}
                {available > 0 && available < stock && (
                  <p className="text-amber-600">Some rooms already booked for these dates</p>
                )}
                {available === stock && (
                  <p className="text-green-600">All rooms available!</p>
                )}
              </div>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          {/* Add-ons selector */}
          <AddOnsSelector
            selections={addOns}
            context={addOnsContext}
            onChange={setAddOns}
            catalog={addOnCatalog}
          />

          <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2 mt-6">
            <h3 className="font-medium text-slate-900">Price summary</h3>
            <p className="text-sm text-slate-700">Room: {room?.name}</p>
            <p className="text-sm text-slate-700">Nights: {nights || 0}</p>
            <p className="text-sm text-slate-700">Guests: {adults} adult(s), {children} child(ren)</p>
            <hr className="my-2" />
            <div className="flex items-center justify-between">
              <span className="text-slate-700 text-sm">Room subtotal</span>
              <span className="font-semibold text-slate-900">{formatINR(roomSubtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 text-sm">Add-ons</span>
              <span className="font-semibold text-slate-900">{formatINR(addOnsTotal)}</span>
            </div>
            <hr className="my-2" />
            <div className="flex items-center justify-between">
              <span className="text-slate-700 text-sm">Subtotal</span>
              <span className="font-semibold text-slate-900">{formatINR(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 text-sm">GST (12%)</span>
              <span className="font-semibold text-slate-900">{formatINR(gst)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 text-sm">Service fee (3.5%)</span>
              <span className="font-semibold text-slate-900">{formatINR(service)}</span>
            </div>
            <hr className="my-2" />
            <div className="flex items-center justify-between">
              <span className="text-slate-900 text-sm font-medium">Total</span>
              <span className="font-semibold text-slate-900">{formatINR(total)}</span>
            </div>
            <p className="text-xs text-slate-600">Taxes and fees included for demo.</p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <button
                onClick={submit}
                className="w-full inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
                disabled={
                  !room ||
                  !checkIn ||
                  !checkOut ||
                  !validDateRange(checkIn, checkOut) ||
                  rooms < 1 ||
                  rooms > (available || 0)
                }
              >
                Continue to Payment
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="w-full inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-slate-700 font-medium hover:bg-slate-50"
                aria-label="Clear booking selection"
              >
                Clear selection
              </button>
            </div>
            <p className="text-xs text-slate-600">You can review before paying.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
