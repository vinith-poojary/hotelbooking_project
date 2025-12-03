/** 
 * utils/pricing.ts
 * Pricing helpers for INR:
 * - Service fee (7%) that combines platform + service costs
 * - GST (default 12%) on subtotal
 * - Grand total helpers
 */

/**
 * Rounds input to a safe non-negative integer (INR) and applies a rate.
 */
function roundPct(amountINR: number, rate: number): number {
  const base = Math.max(0, Math.round(amountINR));
  return Math.round(base * rate);
}

/**
 * Calculates the service fee (3.5%) that combines platform and service costs.
 * Rounded to nearest rupee for a clean display.
 */
export function calcServiceFee(amountINR: number, rate = 0.035): number {
  return roundPct(amountINR, rate);
}

/**
 * Calculates GST (default 12%) from the subtotal.
 */
export function calcGST(subtotalINR: number, rate = 0.12): number {
  return roundPct(subtotalINR, rate);
}

/**
 * Returns subtotal + service fee + GST.
 * Accepts optional override rates to experiment in UI.
 */
export function calcGrandTotal(
  subtotalINR: number,
  opts?: { serviceRate?: number; gstRate?: number }
): number {
  const service = calcServiceFee(subtotalINR, opts?.serviceRate ?? 0.035);
  const gst = calcGST(subtotalINR, opts?.gstRate ?? 0.12);
  return Math.max(0, Math.round(subtotalINR)) + service + gst;
}

/** 
 * Legacy helper kept for backward-compat: subtotal + service fee only.
 * Prefer calcGrandTotal for full breakdown.
 */
export function calcTotal(subtotalINR: number, rate = 0.035): number {
  return Math.max(0, Math.round(subtotalINR)) + calcServiceFee(subtotalINR, rate);
}
