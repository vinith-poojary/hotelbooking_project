import { create } from 'zustand';
import { bookingAPI, adminAPI } from '../services/api';
import { useAuthStore } from './authStore';

export interface Booking {
  id: string;
  userId: string;
  hotelId: string;
  hotelName: string;
  guestName?: string;
  email?: string;
  phone?: string;
  checkIn: string;
  checkOut: string;
  rooms: number;
  adults: number;
  children: number;
  nights: number;
  basePrice: number;
  addOnsTotal: number;
  taxTotal: number;
  total: number;
  currency: string;
  status: 'pending' | 'paid' | 'checked-in' | 'checked-out' | 'cancelled' | 'refunded';
  addOns: any[];
  notes?: string;
  createdAt: string;
  updatedAt?: string;
  // Optional fields used in UI
  totalPriceINR?: number;
  guests?: { adults: number; children: number };
  roomTypeId?: string;
  roomTypeName?: string;
  payment?: { method: string; last4?: string; txnId?: string; time?: string; amountINR?: number };
  roomNumbers?: string[];
}

export interface Hotel {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  description?: string;
  rating: number;
  images: string[];
  mapImage?: string;
  createdAt: string;
}

export interface Room {
  id: string;
  hotelId: string;
  roomType: string;
  capacity: number;
  pricePerNightINR: number;
  amenities: any[];
  description?: string;
  images: string[];
  createdAt: string;
}

interface OrderDraft {
  hotelId: string;
  roomTypeId: string;
  checkIn: string;
  checkOut: string;
  rooms: number;
  adults: number;
  children: number;
  basePrice: number;
  addOns: any[];
  addOnsTotalINR?: number;
  subtotalINR?: number;
  platformFeeINR?: number;
  gstINR?: number;
  serviceFeeINR?: number;
  totalPriceINR?: number;
  guests?: { adults: number; children: number };
}

interface BookingState {
  bookings: Booking[];
  hotels: Hotel[];
  rooms: Room[];
  currentOrder: OrderDraft | null;
  isLoading: boolean;

  setOrder: (order: OrderDraft | null) => void;
  addBooking: (booking: Booking) => Promise<{ ok: boolean; booking?: Booking; error?: string }>;
  getBookings: () => Promise<void>;
  getUserBookings: (userId: string) => Promise<Booking[]>;
  getBookingById: (id: string) => Booking | undefined;
  removeBooking: (id: string) => void;
  updateBookingStatus: (id: string, status: Booking['status']) => Promise<void>;
  setRoomNumbers: (id: string, numbers: string[]) => void;
  getAvailability: (hotelId: string, roomTypeId: string, checkIn: string, checkOut: string, stock: number) => number;
  getAvailabilityRemote: (hotelId: string, checkIn: string, checkOut: string) => Promise<number>;
  getAvailabilityByRoomType: (hotelId: string, roomTypeId: string, checkIn: string, checkOut: string) => Promise<number>;

  getHotelName: (hotelId: string) => string | undefined;
  getRoomName: (hotelId: string, roomTypeId: string) => string | undefined;
}

export const useBookingStore = create<BookingState>((set, get) => ({
  bookings: [],
  hotels: [],
  rooms: [],
  currentOrder: null,
  isLoading: false,

  // Normalize booking objects from API to consistent shapes used in UI
  // - Coerces id/hotelId/roomTypeId to strings for routing/lookup
  // - Ensures guests object exists
  // - Derives totalPriceINR from various possible fields
  // - Leaves other fields as-is
  _normalizeBooking: undefined as any,

  setOrder: (order) => {
    set({ currentOrder: order });
  },

  addBooking: async (booking) => {
    set({ isLoading: true });
    try {
      const result = await bookingAPI.create(booking);
      if (result.status === 'SUCCESS') {
        const raw = result.booking as any;
        const newBooking: Booking = {
          ...raw,
          id: String(raw.id),
          hotelId: String(raw.hotelId),
          roomTypeId: raw.roomTypeId != null ? String(raw.roomTypeId) : raw.roomTypeId,
          guests: raw.guests || { adults: raw.adults ?? 1, children: raw.children ?? 0 },
          totalPriceINR: Number(raw.totalPriceINR ?? raw.total ?? raw.basePrice ?? 0) || 0,
        };
        set((state) => ({
          bookings: [...state.bookings, newBooking],
          isLoading: false,
        }));
        return { ok: true, booking: newBooking };
      } else {
        set({ isLoading: false });
        return { ok: false, error: result.message };
      }
    } catch (error: any) {
      set({ isLoading: false });
      return { ok: false, error: error.message };
    }
  },

  getBookings: async () => {
    set({ isLoading: true });
    try {
      const user = useAuthStore.getState().currentUser;
      const isAdmin = !!(user && (user.isAdmin || user.role === 'admin'));
      const result = isAdmin ? await adminAPI.getAllBookings() : await bookingAPI.getAll();
      if (result.status === 'SUCCESS') {
        const items = Array.isArray(result.data) ? result.data : [];
        const normalized = items.map((raw: any) => ({
          ...raw,
          id: String(raw.id),
          hotelId: String(raw.hotelId),
          roomTypeId: raw.roomTypeId != null ? String(raw.roomTypeId) : raw.roomTypeId,
          guests: raw.guests || { adults: raw.adults ?? 1, children: raw.children ?? 0 },
          totalPriceINR: Number(raw.totalPriceINR ?? raw.total ?? raw.basePrice ?? 0) || 0,
        })) as Booking[];
        set({ bookings: normalized, isLoading: false });
      }
    } catch (error) {
      set({ isLoading: false });
    }
  },

  getUserBookings: async (userId) => {
    set({ isLoading: true });
    try {
      const result = await bookingAPI.getUserBookings(userId);
      if (result.status === 'SUCCESS') {
        const items = Array.isArray(result.data) ? result.data : [];
        const normalized = items.map((raw: any) => ({
          ...raw,
          id: String(raw.id),
          hotelId: String(raw.hotelId),
          roomTypeId: raw.roomTypeId != null ? String(raw.roomTypeId) : raw.roomTypeId,
          guests: raw.guests || { adults: raw.adults ?? 1, children: raw.children ?? 0 },
          totalPriceINR: Number(raw.totalPriceINR ?? raw.total ?? raw.basePrice ?? 0) || 0,
        })) as Booking[];
        set({ bookings: normalized, isLoading: false });
        return normalized;
      } else {
        set({ isLoading: false });
        return [];
      }
    } catch (error) {
      set({ isLoading: false });
      console.error('Failed to fetch user bookings:', error);
      return [];
    }
  },

  getBookingById: (id) => {
    return get().bookings.find((b) => b.id === id);
  },

  removeBooking: (id) => {
    set((state) => ({
      bookings: state.bookings.filter((b) => b.id !== id),
    }));
  },

  updateBookingStatus: async (id, status) => {
    try {
      await bookingAPI.updateStatus(id, status);
      set((state) => ({
        bookings: state.bookings.map((b) =>
          b.id === id ? { ...b, status } : b
        ),
      }));
    } catch (error) {
      console.error('Failed to update booking status', error);
    }
  },

  setRoomNumbers: (id, numbers) => {
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === id ? { ...b, roomNumbers: [...numbers] } : b
      ),
    }));
  },

  getAvailability: (hotelId, roomTypeId, checkIn, checkOut, stock) => {
    const { bookings } = get();
    const conflicting = bookings.filter((b) => {
      if (b.status === 'cancelled' || b.status === 'refunded') return false;
      return (
        b.hotelId === hotelId &&
        new Date(b.checkIn) < new Date(checkOut) &&
        new Date(b.checkOut) > new Date(checkIn)
      );
    });
    // Sum the rooms from all conflicting bookings, not just count bookings
    const bookedRooms = conflicting.reduce((sum, b) => sum + (b.rooms || 0), 0);
    return Math.max(0, stock - bookedRooms);
  },

  getAvailabilityRemote: async (hotelId, checkIn, checkOut) => {
    try {
      const result = await bookingAPI.getAvailability(hotelId, checkIn, checkOut);
      if (result.status === 'SUCCESS') {
        return result.data.bookedRooms || 0;
      }
      return 0;
    } catch (error) {
      console.error('Failed to fetch remote availability:', error);
      return 0;
    }
  },

  getAvailabilityByRoomType: async (hotelId, roomTypeId, checkIn, checkOut) => {
    try {
      const result = await bookingAPI.getAvailabilityByRoomType(hotelId, roomTypeId, checkIn, checkOut);
      if (result.status === 'SUCCESS') {
        return result.data.bookedRooms || 0;
      }
      return 0;
    } catch (error) {
      console.error('Failed to fetch room type availability:', error);
      return 0;
    }
  },

  getHotelName: (hotelId) => {
    const hotel = get().hotels.find((h) => h.id === hotelId);
    return hotel ? hotel.name : undefined;
  },

  getRoomName: (hotelId, roomTypeId) => {
    const room = get().rooms.find(
      (r) => r.hotelId === hotelId && r.id === roomTypeId
    );
    return room ? room.roomType : undefined;
  },
}));
