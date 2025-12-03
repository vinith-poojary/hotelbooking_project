/**  
 * components/StateFilter.tsx  
 * Select/filter component for Indian states.  
 */

 interface Props {
   states: string[];
   value: string;
   onChange: (s: string) => void;
   showAll?: boolean;
 }

 /** StateFilter renders a select box to filter by state. */
 export default function StateFilter({ states, value, onChange, showAll = true }: Props) {
   return (
     <div className="flex items-center gap-2">
       <label className="text-sm text-slate-700">State</label>
       <select
         className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
         value={value}
         onChange={(e) => onChange(e.target.value)}
       >
         {showAll && <option value="">All states</option>}
         {states.map((s) => (
           <option key={s} value={s}>
             {s}
           </option>
         ))}
       </select>
     </div>
   );
 }