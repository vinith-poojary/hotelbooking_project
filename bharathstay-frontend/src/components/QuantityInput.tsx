/**  
 * components/QuantityInput.tsx  
 * Reusable quantity stepper for rooms/guests.  
 */

 interface Props {
   label: string;
   value: number;
   min?: number;
   max?: number;
   onChange: (v: number) => void;
 }

 /** QuantityInput renders + / - buttons with bounds. */
 export default function QuantityInput({ label, value, min = 0, max = 99, onChange }: Props) {
   return (
     <div className="flex items-center justify-between rounded-md border border-slate-300 bg-white px-3 py-2">
       <span className="text-sm text-slate-700">{label}</span>
       <div className="flex items-center gap-2">
         <button
           type="button"
           onClick={() => onChange(Math.max(min, value - 1))}
           className="h-8 w-8 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100"
           aria-label={`Decrease ${label}`}
         >
           −
         </button>
         <span className="w-6 text-center text-slate-900">{value}</span>
         <button
           type="button"
           onClick={() => onChange(Math.min(max, value + 1))}
           className="h-8 w-8 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100"
           aria-label={`Increase ${label}`}
         >
           +
         </button>
       </div>
     </div>
   );
 }