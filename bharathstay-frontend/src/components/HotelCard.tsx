import { Link } from 'react-router';
import { Hotel } from '../data/hotels';
import RatingStars from './RatingStars';
import { formatINR, cityState } from '../utils/format';
import FavoriteButton from './FavoriteButton';
import { useReviewStore } from '../store/reviewStore';

interface Props {
  hotel: Hotel;
  isFavorite: boolean; // Add this prop
}

export default function HotelCard({ hotel, isFavorite }: Props) {
  // Handle hotels without rooms data (from API that doesn't include rooms)
  const minPrice = hotel.rooms && hotel.rooms.length > 0 
    ? Math.min(...hotel.rooms.map(r => Number(r.pricePerNightINR)))
    : 0;

  // Resolve a safe image URL (supports http(s) and data URLs); fallback if invalid
  // Inline SVG placeholder avoids external network calls
  const placeholder =
    "data:image/svg+xml;utf8,"
    + encodeURIComponent(
      "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'>"
      + "<rect width='100%' height='100%' fill='#e5e7eb'/>"
      + "<text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#6b7280' font-family='Arial, Helvetica, sans-serif' font-size='24'>No Image</text>"
      + "</svg>"
    );
  const firstImage = Array.isArray((hotel as any).images) ? (hotel as any).images[0] : undefined;
  const imageSrc = typeof firstImage === 'string' && (firstImage.startsWith('http') || firstImage.startsWith('data:'))
    ? firstImage
    : placeholder;

  // Pull reviews from store and compute a dynamic rating for this hotel.
  const reviews = useReviewStore((s) => s.reviews);
  const { count, avg } = (() => {
    const items = reviews.filter((r) => r.hotelId === hotel.id);
    const count = items.length;
    let sum = 0;
    for (const it of items) {
      const rr = Math.max(1, Math.min(5, Math.round(Number(it.rating))));
      sum += rr;
    }
    const avg = count ? parseFloat((sum / count).toFixed(2)) : 0;
    return { count, avg };
  })();
  const dynamicRating = count ? avg : hotel.rating;
  return (
    <div className="group relative overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm hover:shadow-md transition">
      {/* Favorite Button */}
      <div className="absolute top-3 right-3 z-10 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 md:transition-opacity">
        {/* Pass isFavorite prop down so FavoriteButton knows */}
        <FavoriteButton hotelId={hotel.id} isFavorite={isFavorite} />
      </div>

      {/* Hotel Image */}
      <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={imageSrc}
          className="h-full w-full object-cover group-hover:scale-105 transition"
          alt={hotel.name}
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = placeholder; }}
        />
      </div>

      {/* Hotel Info */}
      <div className="p-4 space-y-2">
        {/* Header with hotel name and rating */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-slate-900 font-semibold line-clamp-1">{hotel.name}</h3>
          <RatingStars rating={dynamicRating} small />
        </div>

        {/* Location */}
        <p className="text-sm text-slate-600">{cityState(hotel.city, hotel.state)}</p>

        {/* Price and CTA */}
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm text-slate-700">
            From <span className="font-semibold text-slate-900">{formatINR(minPrice)}</span>/night
          </p>
          <Link
            to={`/hotels/${hotel.id}`}
            className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
