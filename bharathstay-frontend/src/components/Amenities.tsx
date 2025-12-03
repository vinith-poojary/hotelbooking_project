/**  
 * components/Amenities.tsx  
 * Amenity badges with icons for quick scanning.  
 */

 import { Wifi, Dumbbell, Car, Coffee, Martini, Utensils, Waves, Mountain, Snowflake, Trees, Bath, Sparkles } from 'lucide-react';
 import type { Amenity } from '../data/hotels';

 interface Props {
   amenities: Amenity[];
   compact?: boolean;
 }

 /** Maps amenity name to an icon component. */
 function amenityIcon(a: Amenity) {
   switch (a) {
     case 'WiFi':
       return Wifi;
     case 'Gym':
       return Dumbbell;
     case 'Parking':
       return Car;
     case 'Breakfast':
       return Coffee;
     case 'Bar':
       return Martini;
     case 'Restaurant':
       return Utensils;
     case 'Beach':
       return Waves;
     case 'Mountain View':
       return Mountain;
     case 'Air Conditioning':
       return Snowflake;
     case 'Lake View':
       return Trees;
     case 'Spa':
       return Bath;
     case 'Pool':
       return Sparkles;
     default:
       return Trees;
   }
 }

 /** Renders amenity chips with icons. */
 export default function Amenities({ amenities, compact }: Props) {
   return (
     <div className={`flex flex-wrap gap-2 ${compact ? 'text-xs' : 'text-sm'}`}>
       {amenities.map((a) => {
         const Icon = amenityIcon(a);
         return (
           <span
             key={a}
             className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-slate-700"
           >
             <Icon size={compact ? 12 : 14} className="text-blue-600" />
             {a}
           </span>
         );
       })}
     </div>
   );
 }