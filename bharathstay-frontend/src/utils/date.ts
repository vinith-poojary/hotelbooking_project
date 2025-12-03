/**  
 * utils/date.ts  
 * Date utilities for validation and overlap checks.  
 */

 /** Parses a yyyy-mm-dd date string into Date object (local). */
 export function parseISODate(value: string): Date | null {
   if (!value) return null;
   const d = new Date(value + 'T00:00:00');
   return isNaN(d.getTime()) ? null : d;
 }

 /** Returns number of nights between two yyyy-mm-dd dates. */
 export function nightsBetween(checkIn: string, checkOut: string): number {
   const a = parseISODate(checkIn);
   const b = parseISODate(checkOut);
   if (!a || !b) return 0;
   const diff = b.getTime() - a.getTime();
   return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
 }

 /** True if date range [aStart, aEnd) overlaps [bStart, bEnd). */
 export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
   const aS = parseISODate(aStart)?.getTime() ?? 0;
   const aE = parseISODate(aEnd)?.getTime() ?? 0;
   const bS = parseISODate(bStart)?.getTime() ?? 0;
   const bE = parseISODate(bEnd)?.getTime() ?? 0;
   // Overlap exists if start is before other's end AND end after other's start
   return aS < bE && aE > bS;
 }

 /** Returns true if checkOut is strictly after checkIn. */
 export function validDateRange(checkIn: string, checkOut: string): boolean {
   const n = nightsBetween(checkIn, checkOut);
   return n > 0;
 }