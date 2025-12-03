import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { hotelAPI } from '../services/api'
import HotelCard from '../components/HotelCard'
import { Button } from '../components/ui/button'
import { Star, MapPin, Shield, Clock } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useFavoritesStore } from '../store/favoritesStore'

export default function Home() {
  const currentUser = useAuthStore(state => state.currentUser)
  const userId = currentUser?.id

  const byUser = useFavoritesStore(state => state.byUser)
  const getFavorites = useFavoritesStore(state => state.getFavorites)

  const [hotels, setHotels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Load hotels from API
  useEffect(() => {
    const loadHotels = async () => {
      try {
        setLoading(true)
        const response = await hotelAPI.getAll()
        if (response.status === 'SUCCESS' && response.data) {
          const parsedHotels = response.data.map((hotel: any) => ({
            ...hotel,
            images: (typeof hotel.images === 'string' ? JSON.parse(hotel.images) : hotel.images || [])
              .filter((src: any) => typeof src === 'string' && (src.startsWith('http') || src.startsWith('data:'))),
            rating: hotel.rating ? parseFloat(hotel.rating) : 4.5,
          }))
          setHotels(parsedHotels.slice(0, 6)) // Featured hotels (first 6)
        }
      } catch (error: any) {
        console.error('Error loading hotels:', error)
      } finally {
        setLoading(false)
      }
    }
    loadHotels()
  }, [])

  useEffect(() => {
    if (userId) {
      getFavorites(userId)
    }
  }, [userId, getFavorites])

  // Favorites for current user
  const favoriteHotelIds = userId ? byUser[userId] || [] : []

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative container mx-auto px-4 py-24">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Discover Your Perfect Stay
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Experience luxury accommodations with unbeatable service across India's most beautiful destinations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/hotels">
                <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 text-lg px-8 py-3">
                  Explore Hotels
                </Button>
              </Link>
              {!currentUser ? (
                <Link to="/login">
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="bg-transparent border-white text-white hover:bg-white/10 text-lg px-8 py-3"
                  >
                    Sign In
                  </Button>
                </Link>
              ) : (
                <div className="flex gap-4">
                  <Link to="/bookings">
                    <Button 
                      variant="outline" 
                      size="lg" 
                      className="bg-transparent border-white text-white hover:bg-white/10 text-lg px-8 py-3"
                    >
                      My Bookings
                    </Button>
                  </Link>
                  <Link to="/saved">
                    <Button 
                      variant="outline" 
                      size="lg" 
                      className="bg-transparent border-white text-white hover:bg-white/10 text-lg px-8 py-3"
                    >
                      My Saved Hotels
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose IndiStay?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We're committed to providing the best hotel booking experience with premium features and exceptional service.
            </p>
          </div>
          
          {/* features details */}
        </div>
      </section>

      {/* Featured Hotels Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Featured Hotels
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Handpicked selections of our most popular and highly-rated properties.
            </p>
          </div>
          
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading hotels...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {hotels.map(hotel => (
                  <HotelCard
                    key={hotel.id}
                    hotel={hotel}
                    isFavorite={favoriteHotelIds.includes(hotel.id)}
                  />
                ))}
              </div>
              
              <div className="text-center mt-12">
                <Link to="/hotels">
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3">
                    View All Hotels
                  </Button>
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Book Your Stay?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of satisfied travelers who trust IndiStay for their accommodation needs.
          </p>
          <Link to="/hotels">
            <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 text-lg px-8 py-3">
              Start Exploring
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
