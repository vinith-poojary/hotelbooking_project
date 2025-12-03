/**  
 * pages/Confirmation.tsx  
 * Booking confirmation with summary and check-in/check-out actions.  
 * Shows subtotal, platform fee, and total in the payment section.
 */

 import { useEffect, useMemo, useRef, useState } from 'react';
 import { Link, useNavigate, useParams } from 'react-router';
 import { formatINR } from '../utils/format';
 import { useBookingStore } from '../store/bookingStore';
 import { calcGST, calcServiceFee } from '../utils/pricing';
 import { bookingAPI, hotelAPI } from '../services/api';

 /** Confirmation page shows receipt and post-booking actions. */
 export default function Confirmation() {
   const params = useParams();
   const navigate = useNavigate();
   const bookingFromStore = useBookingStore(s => s.getBookingById(params.bookingId || ''));
   const [booking, setBooking] = useState<any | null>(bookingFromStore || null);
   const [hotel, setHotel] = useState<any | null>(null);
   const [loading, setLoading] = useState<boolean>(false);
  const isStoreBooking = !!bookingFromStore;
  const updateStatus = useBookingStore(s => s.updateBookingStatus);
  const setRoomNumbers = useBookingStore(s => s.setRoomNumbers);

   // If booking isn't in store (e.g., direct load), fetch it by ID
   useEffect(() => {
     (async () => {
       if (!params.bookingId) return;
       if (bookingFromStore) {
         setBooking(bookingFromStore);
         return;
       }
       try {
         setLoading(true);
         const resp = await bookingAPI.getById(params.bookingId);
         if (resp.status === 'SUCCESS' && resp.booking) {
           const raw = resp.booking;
           const normalized = {
             ...raw,
             id: String(raw.id),
             hotelId: String(raw.hotelId),
             roomTypeId: raw.roomTypeId != null ? String(raw.roomTypeId) : raw.roomTypeId,
             guests: raw.guests || { adults: raw.adults ?? 1, children: raw.children ?? 0 },
             totalPriceINR: Number(raw.totalPriceINR ?? raw.total ?? raw.basePrice ?? 0) || 0,
           };
           setBooking(normalized);
         } else {
           setBooking(null);
         }
       } catch (e) {
         console.error('Failed to fetch booking by id', e);
         setBooking(null);
       } finally {
         setLoading(false);
       }
     })();
   }, [params.bookingId, bookingFromStore]);

   // Fetch hotel details for this booking
   useEffect(() => {
     (async () => {
       if (!booking?.hotelId) {
         setHotel(null);
         return;
       }
       try {
         setLoading(true);
         const response = await hotelAPI.getById(booking.hotelId);
         if (response.status === 'SUCCESS' && response.hotel) {
           const h = response.hotel;
           const normalizedHotel = {
             ...h,
             rating: h.rating ? Number(h.rating) : 0,
             images: h.images
               ? (typeof h.images === 'string' ? JSON.parse(h.images) : h.images)
               : [],
             amenities: h.amenities
               ? (typeof h.amenities === 'string' ? JSON.parse(h.amenities) : h.amenities)
               : [],
             rooms: (h.rooms || []).map((r: any) => ({
               ...r,
               id: r.id,
               name: r.roomType || r.name,
               pricePerNightINR: Number(r.pricePerNightINR || r.pricePerNight || 0),
               images: r.images ? (typeof r.images === 'string' ? JSON.parse(r.images) : r.images) : [],
               amenities: r.amenities ? (typeof r.amenities === 'string' ? JSON.parse(r.amenities) : r.amenities) : [],
               stock: 10,
               capacity: r.capacity || 2,
               description: r.description || ''
             }))
           };
           setHotel(normalizedHotel);
         } else {
           setHotel(null);
         }
       } catch (e) {
         console.error('Failed to fetch hotel for booking', e);
         setHotel(null);
       } finally {
         setLoading(false);
       }
     })();
   }, [booking?.hotelId]);

  // Move receipt and other hooks-dependent logic into a child component to keep hook order stable

   if (loading) {
     return (
       <div className="mx-auto max-w-3xl px-4 py-12 text-center">
         <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
         <p className="mt-4 text-slate-700">Loading booking details...</p>
       </div>
     );
   }

   if (!booking) {
     return (
       <div className="mx-auto max-w-3xl px-4 py-12 text-center">
         <p className="text-slate-700">No booking found.</p>
         <Link to="/hotels" className="text-blue-700 underline">Find hotels</Link>
       </div>
     );
   }

   if (!hotel) {
     return (
       <div className="mx-auto max-w-3xl px-4 py-12 text-center">
         <p className="text-slate-700">Hotel not found for this booking.</p>
         <Link to="/hotels" className="text-blue-700 underline">Back to Hotels</Link>
       </div>
     );
   }
   return (
     <ConfirmationBody
       booking={booking}
       hotel={hotel}
       onUpdateStatus={updateStatus}
       onSetRoomNumbers={setRoomNumbers}
       isStoreBooking={isStoreBooking}
     />
   );
 }

// Child component holds hooks that should only run when booking and hotel exist,
// keeping parent hook order consistent across renders.
function ConfirmationBody({
  booking,
  hotel,
  onUpdateStatus,
  onSetRoomNumbers,
  isStoreBooking,
}: {
  booking: any;
  hotel: any;
  onUpdateStatus: (id: string, status: any) => void;
  onSetRoomNumbers: (id: string, numbers: string[]) => void;
  isStoreBooking: boolean;
}) {
  const assignedRef = useRef<boolean>(false);
  // Ensure booking has required fields with defaults
  const safeBooking = {
    ...booking,
    guests: booking.guests || { adults: booking.adults || 1, children: booking.children || 0 },
    payment: booking.payment || { method: 'Card', amountINR: booking.totalPriceINR || booking.total || 0 },
    roomTypeName: booking.roomTypeName || 'Room',
    totalPriceINR: booking.totalPriceINR || booking.total || 0,
    rooms: booking.rooms || 1,
    roomNumbers: (booking as any).roomNumbers || []
  };

  const canCheckIn = safeBooking.status === 'paid';
  const canCheckOut = safeBooking.status === 'checked-in';

  // Compute amounts with numeric fallbacks to avoid NaN in UI
  const subtotalINR = Number((safeBooking as any).subtotalINR ?? safeBooking.totalPriceINR ?? 0) || 0;
  const addOnsTotalINR = Number((safeBooking as any).addOnsTotalINR ?? 0) || 0;
  const roomSubtotalINR = Math.max(0, subtotalINR - addOnsTotalINR);
  const storedGST = (safeBooking as any).gstINR;
  const storedService = (safeBooking as any).serviceFeeINR;
  const gstINR = typeof storedGST === 'number' ? storedGST : calcGST(subtotalINR);
  const serviceFeeINR = typeof storedService === 'number' ? storedService : calcServiceFee(subtotalINR);

  function generateRoomNumbers(count: number, seed: string): string[] {
    let acc = 0 >>> 0;
    for (let i = 0; i < seed.length; i++) {
      acc = ((acc * 31) + seed.charCodeAt(i)) >>> 0;
    }
    const nums: string[] = [];
    let base = (acc % 700) + 100;
    for (let i = 0; i < count; i++) {
      const n = base + i;
      const floor = Math.max(1, Math.min(9, Math.floor(n / 100)));
      const room = String(n % 100).padStart(2, '0');
      nums.push(`${floor}${room}`);
    }
    return nums;
  }

  const roomNumbers = useMemo(() => {
    if (safeBooking.roomNumbers && safeBooking.roomNumbers.length === safeBooking.rooms) return safeBooking.roomNumbers;
    return generateRoomNumbers(safeBooking.rooms, safeBooking.id);
  }, [safeBooking.roomNumbers, safeBooking.rooms, safeBooking.id]);

  useEffect(() => {
    // Only persist room numbers back to the store if this booking originated from the store.
    // When viewing a booking loaded directly from the API (not in store), avoid writing into the store
    // to prevent update loops due to parent not consuming store booking state.
    if (!isStoreBooking) return;
    if (assignedRef.current) return;
    const hasAssigned = Array.isArray(safeBooking.roomNumbers) && safeBooking.roomNumbers.length === safeBooking.rooms;
    const eligible = safeBooking.status === 'paid' || safeBooking.status === 'checked-in' || safeBooking.status === 'checked-out';
    if (!hasAssigned && eligible) {
      onSetRoomNumbers(safeBooking.id, roomNumbers);
      assignedRef.current = true;
    }
  }, [isStoreBooking, safeBooking.id, safeBooking.rooms, safeBooking.status, (safeBooking.roomNumbers && safeBooking.roomNumbers.length) || 0, onSetRoomNumbers, roomNumbers]);

  function onCheckIn() {
    onUpdateStatus(safeBooking.id, 'checked-in');
  }
  function onCheckOut() {
    onUpdateStatus(safeBooking.id, 'checked-out');
  }

  // Receipt helpers moved here
  const downloadReceipt = () => {
    const b = safeBooking;
    const h = hotel;
    const guests = (b as any).guests || { adults: (b as any).adults || 1, children: (b as any).children || 0 };
    const subtotal = (b as any).subtotalINR ?? (b as any).totalPriceINR ?? (b as any).total ?? (b as any).basePrice ?? 0;
    const addOnsTotal = (b as any).addOnsTotalINR ?? 0;
    const totalINR = (b as any).totalPriceINR ?? (b as any).total ?? subtotal;

    const receiptContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Booking Receipt - ${h.name}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563eb; padding-bottom: 20px; }
          .hotel-name { font-size: 24px; font-weight: bold; color: #2563eb; margin-bottom: 5px; }
          .booking-id { font-size: 14px; color: #666; }
          .section { margin: 20px 0; }
          .section-title { font-weight: bold; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 10px; }
          .row { display: flex; justify-content: space-between; margin: 5px 0; }
          .total-row { border-top: 2px solid #2563eb; padding-top: 10px; font-weight: bold; }
          .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
          @media print { body { margin: 0; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="hotel-name">IndiStay</div>
          <div class="booking-id">Booking ID: ${b.id}</div>
          <div>${new Date().toLocaleDateString()}</div>
        </div>
        
        <div class="section">
          <div class="section-title">Hotel Details</div>
          <div class="row"><span>Hotel:</span><span>${h.name}</span></div>
          <div class="row"><span>Address:</span><span>${h.address}</span></div>
          <div class="row"><span>Room Type:</span><span>${(b as any).roomTypeName || 'Room'}</span></div>
          <div class="row"><span>Room Numbers:</span><span>${roomNumbers.join(', ')}</span></div>
        </div>
        
        <div class="section">
          <div class="section-title">Stay Details</div>
          <div class="row"><span>Check-in:</span><span>${b.checkIn}</span></div>
          <div class="row"><span>Check-out:</span><span>${b.checkOut}</span></div>
          <div class="row"><span>Guests:</span><span>${guests.adults} adults, ${guests.children} children</span></div>
          <div class="row"><span>Rooms:</span><span>${b.rooms}</span></div>
        </div>
        
        <div class="section">
          <div class="section-title">Payment Details</div>
          <div class="row"><span>Room Subtotal:</span><span>${formatINR(subtotal - addOnsTotal)}</span></div>
          <div class="row"><span>Add-ons:</span><span>${formatINR(addOnsTotal)}</span></div>
          <div class="row"><span>Subtotal:</span><span>${formatINR(subtotal)}</span></div>
          <div class="row"><span>GST (12%):</span><span>${formatINR(gstINR)}</span></div>
          <div class="row"><span>Service Fee (3.5%):</span><span>${formatINR(serviceFeeINR)}</span></div>
          <div class="row total-row"><span>Total Paid:</span><span>${formatINR(totalINR)}</span></div>
          <div class="row"><span>Payment Method:</span><span>${(b as any).payment?.method || 'Card'}</span></div>
          ${(b as any).payment?.last4 ? `<div class="row"><span>Card:</span><span>**** ${(b as any).payment.last4}</span></div>` : ''}
          ${(b as any).payment?.txnId ? `<div class="row"><span>Transaction ID:</span><span>${(b as any).payment.txnId}</span></div>` : ''}
          <div class="row"><span>Status:</span><span>${b.status}</span></div>
        </div>
        
        <div class="footer">
          Thank you for choosing IndiStay!<br>
          For any queries, please contact support@indistay.com
        </div>
      </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(receiptContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  };

  const handlePrintReceipt = () => {
    downloadReceipt();
  };

  const handleDownloadReceipt = () => {
    const b = safeBooking;
    const h = hotel;
    const guests = (b as any).guests || { adults: (b as any).adults || 1, children: (b as any).children || 0 };
    const subtotal = (b as any).subtotalINR ?? (b as any).totalPriceINR ?? (b as any).total ?? (b as any).basePrice ?? 0;
    const addOnsTotal = (b as any).addOnsTotalINR ?? 0;
    const totalINR = (b as any).totalPriceINR ?? (b as any).total ?? subtotal;

    const receiptText = `
INDISTAY - BOOKING RECEIPT
==========================

Booking ID: ${b.id}
Date: ${new Date().toLocaleDateString()}

HOTEL DETAILS
-------------
Hotel: ${h.name}
Address: ${h.address}
Room Type: ${(b as any).roomTypeName || 'Room'}
Room Numbers: ${roomNumbers.join(', ')}

STAY DETAILS
------------
Check-in: ${b.checkIn}
Check-out: ${b.checkOut}
Guests: ${guests.adults} adults, ${guests.children} children
Rooms: ${b.rooms}

PAYMENT DETAILS
---------------
Room Subtotal: ${formatINR(subtotal - addOnsTotal)}
Add-ons: ${formatINR(addOnsTotal)}
Subtotal: ${formatINR(subtotal)}
GST (12%): ${formatINR(gstINR)}
Service Fee (3.5%): ${formatINR(serviceFeeINR)}
Total Paid: ${formatINR(totalINR)}
Payment Method: ${(b as any).payment?.method || 'Card'}
${(b as any).payment?.last4 ? `Card: **** ${(b as any).payment.last4}` : ''}
${(b as any).payment?.txnId ? `Transaction ID: ${(b as any).payment.txnId}` : ''}
Status: ${b.status}

Thank you for choosing IndiStay!
For any queries, please contact support@indistay.com
     `.trim();
    
    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `indistay-receipt-${b.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-semibold text-slate-900">Booking Confirmed</h1>
      <p className="text-slate-700 mt-1">Your booking ID is <span className="font-mono font-medium">{safeBooking.id}</span></p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Summary */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex gap-4">
              <div className="w-40 h-28 overflow-hidden rounded bg-slate-100">
                <img src={hotel.images[0]} alt={hotel.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900">{hotel.name}</h3>
                <p className="text-sm text-slate-700">{hotel.address}</p>
                <p className="text-sm text-slate-700">Room: {safeBooking.roomTypeName} • Rooms: {safeBooking.rooms}</p>
                <p className="text-sm text-slate-700">Room nos: {roomNumbers.join(', ')}</p>
                <p className="text-sm text-slate-700">Guests: {safeBooking.guests.adults} adults, {safeBooking.guests.children} children</p>
                <p className="text-sm text-slate-700">Check-in: {safeBooking.checkIn} • Check-out: {safeBooking.checkOut}</p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
            <h3 className="font-medium text-slate-900">Payment</h3>

            {/* Breakdown */}
            <div className="flex items-center justify-between">
              <span className="text-slate-700 text-sm">Room subtotal</span>
              <span className="text-slate-900 font-medium">{formatINR(roomSubtotalINR)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 text-sm">Add-ons</span>
              <span className="text-slate-900 font-medium">{formatINR(addOnsTotalINR)}</span>
            </div>
            <hr className="my-2" />
            <div className="flex items-center justify-between">
              <span className="text-slate-700 text-sm">Subtotal</span>
              <span className="text-slate-900 font-medium">{formatINR(subtotalINR)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 text-sm">GST (12%)</span>
              <span className="text-slate-900 font-medium">{formatINR(gstINR)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 text-sm">Service fee (3.5%)</span>
              <span className="text-slate-900 font-medium">{formatINR(serviceFeeINR)}</span>
            </div>
            <hr className="my-2" />
            <p className="text-sm text-slate-700">Amount: {formatINR(safeBooking.totalPriceINR)}</p>
            <p className="text-sm text-slate-700">Method: {safeBooking.payment?.method}</p>
            {safeBooking.payment?.last4 && <p className="text-sm text-slate-700">Card ending: **** {safeBooking.payment.last4}</p>}
            {safeBooking.payment?.txnId && <p className="text-sm text-slate-700">Txn ID: {safeBooking.payment.txnId}</p>}
            <p className="text-sm text-slate-700">Status: <span className="font-medium">{safeBooking.status}</span></p>
          </div>
        </div>

        {/* Actions */}
        <div className="lg:col-span-1">
          <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
            <h3 className="font-medium text-slate-900">Guest actions</h3>
            
            {/* Receipt Actions */}
            <div className="border-t pt-3 -mx-4 px-4 space-y-2">
              <h4 className="font-medium text-slate-900 text-sm">Receipt</h4>
              <button
                onClick={handlePrintReceipt}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-slate-800 font-medium hover:bg-slate-50"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Print Receipt
              </button>
              <button
                onClick={handleDownloadReceipt}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-slate-800 font-medium hover:bg-slate-50"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download Receipt
              </button>
            </div>

            {/* Booking Actions */}
            <div className="border-t pt-3 -mx-4 px-4 space-y-2">
              <h4 className="font-medium text-slate-900 text-sm">Booking</h4>
              <button
                disabled={!canCheckIn}
                onClick={onCheckIn}
                className="w-full inline-flex items-center justify-center rounded-md bg-green-600 px-4 py-2 text-white font-medium hover:bg-green-700 disabled:opacity-50"
              >
                Check-in
              </button>
              <button
                disabled={!canCheckOut}
                onClick={onCheckOut}
                className="w-full inline-flex items-center justify-center rounded-md bg-orange-600 px-4 py-2 text-white font-medium hover:bg-orange-700 disabled:opacity-50"
              >
                Check-out
              </button>
              <Link
                to="/hotels"
                className="w-full inline-flex items-center justify-center rounded-md border border-slate-300 px-4 py-2 text-slate-800 font-medium hover:bg-slate-50"
              >
                Find another stay
              </Link>
            </div>
            
            <p className="text-xs text-slate-600 text-center">Actions enabled only for paid bookings.</p>
          </div>
        </div>
      </div>
    </div>
  );
}