/**
 * components/MapCard.tsx
 * Reusable card that shows a static map image for a hotel and a link to open Google Maps.
 * Uses hotel.mapImage if provided; otherwise falls back to a smart placeholder based on city/state.
 */

import React from 'react'

/** Props for MapCard. */
export interface MapCardProps {
  /** Full postal address to show and use for Google Maps query. */
  address: string
  /** City name to help render a meaningful placeholder map image. */
  city?: string
  /** State or region name to improve placeholder map context. */
  state?: string
  /** Optional hotel display name for alt text and query fallback. */
  hotelName?: string
  /** Optional explicit map image URL if available in data. */
  mapImage?: string
  /** Optional custom Google Maps URL (e.g., shortened link). */
  mapUrl?: string
}

/** MapCard renders a static map preview with an external link to open Google Maps. */
export default function MapCard({
  address,
  city,
  state,
  hotelName,
  mapImage,
  mapUrl,
}: MapCardProps) {
  // Build a sensible placeholder description for the map preview.
  const placeLabel = hotelName || city || 'Hotel location'
  // Smart placeholder per spec; spaces are allowed in the keyword string.
  // Example: https://sider.ai/autoimage/map mumbai karnataka
  const placeholderKeywords = ['map', city, state].filter(Boolean).join(' ')
  const src =
    mapImage ||
    `https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/bd7d5fd5-9be3-4268-974d-e77cf308290b.jpg`

  // Use custom mapUrl if provided, otherwise generate Google Maps search URL
  const mapsUrl = mapUrl || (() => {
    const searchQuery = hotelName 
      ? `${hotelName}, ${address}` 
      : address || [city, state].filter(Boolean).join(', ')
    const query = encodeURIComponent(searchQuery)
    return `https://www.google.com/maps/search/?api=1&query=${query}`
  })()

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium text-slate-900 mb-1">Location map</div>
          <div className="text-sm text-slate-600 break-words">{address}</div>
        </div>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
          aria-label="Open location in Google Maps"
        >
          Open in Google Maps
        </a>
      </div>
    </div>
  )
}
