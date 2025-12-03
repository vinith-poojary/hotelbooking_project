/**
 * TestFavoriteButton.tsx
 * Simple test component to verify FavoriteButton functionality
 */

import FavoriteButton from './FavoriteButton';

/**
 * Test component to verify FavoriteButton is working
 */
export default function TestFavoriteButton() {
  return (
    <div className="p-8 bg-gray-100">
      <h2 className="text-xl font-bold mb-4">Test Favorite Buttons</h2>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <span>Small:</span>
          <FavoriteButton hotelId="test-1" size="sm" />
        </div>
        <div className="flex items-center gap-4">
          <span>Medium:</span>
          <FavoriteButton hotelId="test-2" size="md" />
        </div>
        <div className="flex items-center gap-4">
          <span>Large:</span>
          <FavoriteButton hotelId="test-3" size="lg" />
        </div>
      </div>
    </div>
  );
}