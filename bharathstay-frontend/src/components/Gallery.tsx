/**  
 * components/Gallery.tsx  
 * Simple image gallery with main + thumbnails.  
 */

 import { useState } from 'react';

 interface Props {
   images: string[];
   alt: string;
 }

 /** Gallery with selectable thumbnails; accessible alt text provided. */
 export default function Gallery({ images, alt }: Props) {
   const [active, setActive] = useState(0);
   const has = images.length > 0;
   return (
     <div className="space-y-3">
       <div className="aspect-[16/9] w-full overflow-hidden rounded-md bg-slate-100">
         {has ? (
           <img src={images[active]} alt={alt} className="h-full w-full object-cover" />
         ) : (
           <div className="h-full w-full bg-slate-100" />
         )}
       </div>
       {images.length > 1 && (
         <div className="flex gap-2 overflow-x-auto">
           {images.map((src, i) => (
             <button
               key={src + i}
               onClick={() => setActive(i)}
               className={`h-16 w-24 overflow-hidden rounded border ${i === active ? 'border-blue-600' : 'border-slate-200'}`}
               aria-label={`Show image ${i + 1}`}
             >
               <img src={src} alt={`${alt} ${i + 1}`} className="h-full w-full object-cover" />
             </button>
           ))}
         </div>
       )}
     </div>
   );
 }