/**  
 * components/RatingStars.tsx  
 * Displays a 0–5 star rating with accessible text.  
 */

 import { Star } from 'lucide-react';

 interface RatingStarsProps {
   /** Rating from 0 to 5. */
   rating: number;
   /** Optional small text size. */
   small?: boolean;
 }

 /** RatingStars renders filled/outlined stars to represent rating. */
 export default function RatingStars({ rating = 0, small }: RatingStarsProps) {
   // Coerce incoming rating (can be string from API) into a safe 0-5 number.
   const numeric = Number(rating);
   const safeRating = Number.isFinite(numeric) ? numeric : 0;
   const full = Math.max(0, Math.min(5, Math.round(safeRating)));
   const displayRating = safeRating.toFixed(1);
   
   return (
     <div className="flex items-center gap-1" aria-label={`Rating ${displayRating} out of 5`}>
       {Array.from({ length: 5 }).map((_, i) => (
         <Star
           key={i}
           size={small ? 14 : 16}
           className={i < full ? 'fill-yellow-400 text-yellow-400' : 'fill-transparent text-slate-300'}
           strokeWidth={2}
         />
       ))}
       <span className={`ml-1 ${small ? 'text-xs' : 'text-sm'} font-medium text-slate-700`}>{displayRating}</span>
     </div>
   );
 }