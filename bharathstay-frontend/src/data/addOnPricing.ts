/**
 * data/addOnPricing.ts
 * Hotel-specific pricing overrides for add-ons and helpers to resolve a hotel-scoped catalog.
 * Falls back to the base catalog prices if an override is not specified.
 */

import type { AddOn } from './addOns'
import { ADD_ONS } from './addOns'

/** Maps hotelId -> (addOnId -> priceINR). */
export interface PerHotelAddOnPricing {
  [hotelId: string]: {
    [addOnId: string]: number
  }
}

/**
 * Example pricing overrides. Adjust freely as needed:
 * - If a hotelId or addOnId is missing here, the default price from ADD_ONS is used.
 */
export const HOTEL_ADDON_PRICING: PerHotelAddOnPricing = {
  'taj-mumbai': {
    'all-meals': 1400,
    'extra-bed': 900,
  },
  'oberoi-udaivilas': {
    'all-meals': 1600,
    'extra-bed': 1000,
  },
  'kumarakom-lake': {
    'all-meals': 1200,
    'extra-bed': 700,
  },
  'w-goa': {
    'all-meals': 1300,
    'extra-bed': 800,
  },
  'itc-chola-chennai': {
    'all-meals': 1250,
    'extra-bed': 750,
  },
  'leela-bengaluru': {
    'all-meals': 1350,
    'extra-bed': 850,
  },
  // Add more hotels or override entries as needed...
}

/**
 * Returns a hotel-specific add-on catalog by overriding priceINR from the base catalog.
 * @param hotelId - Target hotel id
 * @param base - Base catalog; defaults to global ADD_ONS
 */
export function catalogForHotel(hotelId: string, base: AddOn[] = ADD_ONS): AddOn[] {
  const overrides = HOTEL_ADDON_PRICING[hotelId]
  if (!overrides) return base
  return base.map((a) => ({
    ...a,
    priceINR: overrides[a.id] ?? a.priceINR,
  }))
}
