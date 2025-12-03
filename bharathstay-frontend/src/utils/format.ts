/**  
 * utils/format.ts  
 * Utility helpers for currency, text, and small formatters.  
 */

 /** Formats a number as INR currency with Indian grouping and no decimals. */
 export function formatINR(amount: number): string {
   return new Intl.NumberFormat('en-IN', {
     style: 'currency',
     currency: 'INR',
     maximumFractionDigits: 0,
   }).format(Math.max(0, Math.round(amount)));
 }

 /** Returns pluralized label from a count and base word (simple). */
 export function pluralize(count: number, singular: string, plural?: string) {
   return `${count} ${count === 1 ? singular : (plural ?? singular + 's')}`;
 }

 /** Joins a city and state with a comma, skipping empties. */
 export function cityState(city?: string, state?: string) {
   return [city, state].filter(Boolean).join(', ');
 }