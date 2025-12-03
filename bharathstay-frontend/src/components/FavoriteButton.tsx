import { Heart } from 'lucide-react';
import { useFavoritesStore } from '../store/favoritesStore';
import { useAuthStore } from '../store/authStore';

interface FavoriteButtonProps {
  hotelId: string;
  isFavorite?: boolean; // Make optional to support legacy usage
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

function iconPx(size: 'sm' | 'md' | 'lg' = 'md'): number {
  switch (size) {
    case 'sm':
      return 16;
    case 'lg':
      return 24;
    default:
      return 20;
  }
}

export default function FavoriteButton({
  hotelId,
  isFavorite: isFavoriteProp,
  size = 'md',
  className = '',
}: FavoriteButtonProps) {
  const currentUser = useAuthStore(state => state.currentUser);
  const userId = currentUser?.id;

  const byUser = useFavoritesStore(state => state.byUser);
  const toggle = useFavoritesStore(state => state.toggle);

  // If isFavorite prop is passed, use it. Otherwise fallback to store state.
  const isFavorited =
    typeof isFavoriteProp === 'boolean'
      ? isFavoriteProp
      : userId
      ? (byUser[userId] || []).includes(hotelId)
      : false;

  const px = iconPx(size);

  return (
    <button
      type="button"
      aria-pressed={isFavorited}
      aria-label={isFavorited ? 'Unsave hotel' : 'Save hotel'}
      onClick={e => {
        e.preventDefault();
        e.stopPropagation();
        if (!userId) {
          window.location.hash = '#/login';
          return;
        }
        toggle(userId, hotelId);
      }}
      className={`inline-flex items-center justify-center rounded-full border border-slate-200 bg-white/95 hover:bg-white text-slate-700 shadow p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
      title={!userId ? 'Login to save' : isFavorited ? 'Saved' : 'Save'}
    >
      <Heart
        width={px}
        height={px}
        className={isFavorited ? 'text-red-600' : 'text-slate-700'}
        fill={isFavorited ? 'currentColor' : 'none'}
        strokeWidth={2}
      />
      <span className="sr-only">{isFavorited ? 'Saved' : 'Save'}</span>
    </button>
  );
}
