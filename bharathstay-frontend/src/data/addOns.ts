/**
 * data/addOns.ts
 * Catalog of purchasable add-ons (upsells) with pricing and billing models.
 * Update: Merge Breakfast, Lunch, and Dinner into a single "All meals package" and keep "Extra bed".
 */

export type AddOnBilling = 'perStay' | 'perNightPerGuest' | 'perNightPerRoom'

/** Describes a purchasable add-on shown during booking. */
export interface AddOn {
  /** Unique id used in selections. */
  id: string
  /** Short display name. */
  name: string
  /** Optional description explaining the add-on. */
  description?: string
  /** Price in INR for one billing unit. */
  priceINR: number
  /** Billing model determining how units are computed. */
  billing: AddOnBilling
}

/**
 * Catalog:
 * - All meals package is charged per guest per night (covers Breakfast + Lunch + Dinner).
 * - Extra bed is charged per room per night and applies to all rooms in the booking.
 */
export const ADD_ONS: AddOn[] = [
  {
    id: 'all-meals',
    name: 'All meals package',
    description: 'Breakfast + Lunch + Dinner for each guest, every night of the stay.',
    priceINR: 1100, // 300 + 350 + 450 to maintain existing overall pricing
    billing: 'perNightPerGuest',
  },
  {
    id: 'extra-bed',
    name: 'Extra bed',
    description: 'Rollaway extra bed per room per night.',
    priceINR: 600,
    billing: 'perNightPerRoom',
  },
]