/**  
 * components/Footer.tsx  
 * Simple footer with info and credits.  
 */

 export default function Footer() {
   return (
     <footer className="border-t border-slate-200 bg-slate-50">
       <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 grid gap-6 md:grid-cols-3">
         <div>
           <h3 className="text-slate-800 font-semibold">IndiStay</h3>
           <p className="mt-2 text-sm text-slate-600">
             A curated selection of India’s finest hotels and resorts. Demo app with sample data for booking flow.
           </p>
         </div>
         <div>
           <h4 className="text-slate-800 font-medium">Help</h4>
           <ul className="mt-2 text-sm text-slate-600 space-y-1">
             <li>Support: help@indistay.example</li>
             <li>Phone: +91-99999-00000</li>
             <li>Hours: 9:00–18:00 IST</li>
           </ul>
         </div>
         <div>
           <h4 className="text-slate-800 font-medium">Legal</h4>
           <p className="mt-2 text-sm text-slate-600">
             Prices in INR (₹). All bookings subject to property availability and policies.
           </p>
         </div>
       </div>
       <div className="text-center text-xs text-slate-500 py-4">© {new Date().getFullYear()} IndiStay · Demo</div>
     </footer>
   );
 }