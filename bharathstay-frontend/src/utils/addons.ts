/**
 * utils/addons.ts
 * Helpers to compute add-on line units, line totals, and overall add-ons total.
 */

import type { AddOn, AddOnBilling } from '../data/addOns'

/** Selection of an add-on with a quantity. unit=0 means not selected. */
export interface AddOnSelection {
  id: string
  unit: number
}

/** Context required to compute units for add-on billing models. */
export interface AddOnContext {
  nights: number
  rooms: number
  guests: number
}

/** Finds an add-on by id from a catalog. */
export function findAddOn(catalog: AddOn[], id: string): AddOn | undefined {
  return catalog.find(a => a.id === id)
}

/**
 * Computes the number of billing units for a given add-on and booking context.
 * - perStay → 1
 * - perNightPerGuest → nights * guests
 * - perNightPerRoom → nights * rooms
 */
export function lineUnits(billing: AddOnBilling, ctx: AddOnContext): number {
  switch (billing) {
    case 'perStay':
      return 1
    case 'perNightPerGuest':
      return Math.max(0, ctx.nights) * Math.max(0, ctx.guests)
    case 'perNightPerRoom':
      return Math.max(0, ctx.nights) * Math.max(0, ctx.rooms)
    default:
      return 0
  }
}

/** Returns the INR total for a single selection line. */
export function lineTotalINR(addOn: AddOn, sel: AddOnSelection, ctx: AddOnContext): number {
  if (!sel.unit) return 0
  const units = lineUnits(addOn.billing, ctx)
  return addOn.priceINR * units * sel.unit
}

/** Sums INR totals across all selections in the given catalog and context. */
export function calcAddOnsTotal(
  selections: AddOnSelection[],
  ctx: AddOnContext,
  catalog: AddOn[]
): number {
  return selections.reduce((sum, sel) => {
    const addOn = findAddOn(catalog, sel.id)
    if (!addOn) return sum
    return sum + lineTotalINR(addOn, sel, ctx)
  }, 0)
}
