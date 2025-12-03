import { useEffect, useMemo, useState } from 'react'
import { useFavoritesStore } from '../store/favoritesStore'
import HotelCard from '../components/HotelCard'
import { Button } from '../components/ui/button'
import { Bookmark, Link, LogIn } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { hotelAPI } from '../services/api'

export default function SavedHotels() {
  const currentUser = useAuthStore(state => state.currentUser)
  const userId = currentUser?.id

  // Access favorites store state and actions
  const byUser = useFavoritesStore(state => state.byUser)
  const getFavorites = useFavoritesStore(state => state.getFavorites)
  const clear = useFavoritesStore(state => state.clear)

  // State for hotels from API
  const [allHotels, setAllHotels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Load favorites on userId change (e.g., on login or page load)
  useEffect(() => {
    if (userId) {
      getFavorites(userId)
    }
  }, [userId, getFavorites])

  // Fetch all hotels from API
  useEffect(() => {
    const loadHotels = async () => {
      try {
        setLoading(true)
        const response = await hotelAPI.getAll()
        if (response.status === 'SUCCESS') {
          // Parse JSON fields from API response
          const parsedHotels = (response.data || []).map((hotel: any) => ({
            ...hotel,
            images: hotel.images ? JSON.parse(hotel.images) : [],
            amenities: hotel.amenities ? JSON.parse(hotel.amenities) : [],
            rooms: hotel.rooms || []
          }))
          setAllHotels(parsedHotels)
        }
      } catch (error) {
        console.error('Failed to load hotels:', error)
      } finally {
        setLoading(false)
      }
    }
    loadHotels()
  }, [])

  const savedIds = userId ? byUser[userId] || [] : []

  const savedHotels = useMemo(
    () => allHotels.filter(hotel => savedIds.includes(hotel.id)),
    [allHotels, savedIds]
  )

  if (!userId) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="bg-white border rounded-lg p-8 text-center">
            <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
              <LogIn className="h-6 w-6 text-blue-700" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Sign in to view Saved Hotels</h1>
            <p className="text-gray-600 mt-2">
              Your saved hotels are kept private and tied to your account.
            </p>
            <div className="mt-6">
              <Link to="/login">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">Login</Button>
              </Link>
              <Link to="/register">
                <Button variant="outline" className="ml-3 bg-transparent">Create account</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
              <Bookmark className="h-5 w-5 text-blue-700" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Saved Hotels</h1>
          </div>
          {savedHotels.length > 0 && (
            <Button
              variant="outline"
              onClick={() => {
                if (window.confirm('Clear all saved hotels? This cannot be undone.')) {
                  clear(userId)
                }
              }}
            >
              Clear All
            </Button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-16 bg-white rounded-lg border">
            <p className="text-gray-600">Loading saved hotels...</p>
          </div>
        ) : savedHotels.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedHotels.map(hotel => (
              <HotelCard
                key={hotel.id}
                hotel={hotel}
                isFavorite={savedIds.includes(hotel.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-lg border">
            <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
              <Bookmark className="h-6 w-6 text-blue-700" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">No saved hotels yet</h3>
            <p className="text-gray-600 mt-1">
              Tap the heart on any hotel to save it here.
            </p>
            <div className="mt-6">
              <Link to="/hotels">
                <Button>Browse Hotels</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
