/**
 * Hotels.tsx
 * Main hotels listing page with search, filtering, and hotel cards display.
 * Includes advanced filtering options for price, amenities, rating, and location.
 */
import { useState, useMemo, useEffect } from 'react'
import { Search, Filter, X } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../components/ui/sheet'
import { Slider } from '../components/ui/slider'
import { Checkbox } from '../components/ui/checkbox'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'
import HotelCard from '../components/HotelCard'
import StateFilter from '../components/StateFilter'
import { hotelAPI } from '../services/api'
import { useAuthStore } from '../store/authStore'
import { useFavoritesStore } from '../store/favoritesStore'
import { toast } from 'sonner'

/** Filter state interface */
interface FilterState {
  priceRange: [number, number]
  amenities: string[]
  minRating: number
  searchQuery: string
  selectedState: string
}

export default function Hotels() {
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
          // Fetch room details for each hotel
          const hotelsWithRooms = await Promise.all(
            response.data.map(async (hotel: any) => {
              try {
                const hotelDetails = await hotelAPI.getById(hotel.id)
                const rooms = hotelDetails.hotel?.rooms || []
                return {
                  ...hotel,
                  images: (typeof hotel.images === 'string' ? JSON.parse(hotel.images) : hotel.images || [])
                    .filter((src: any) => typeof src === 'string' && (src.startsWith('http') || src.startsWith('data:'))),
                  rating: hotel.rating ? parseFloat(hotel.rating) : 4.5,
                  amenities: hotel.amenities || [],
                  rooms: rooms.map((room: any) => ({
                    ...room,
                    pricePerNightINR: parseFloat(room.pricePerNightINR || 0)
                  }))
                }
              } catch (error) {
                // If room details fail, return hotel without rooms
                return {
                  ...hotel,
                  images: (typeof hotel.images === 'string' ? JSON.parse(hotel.images) : hotel.images || [])
                    .filter((src: any) => typeof src === 'string' && (src.startsWith('http') || src.startsWith('data:'))),
                  rating: hotel.rating ? parseFloat(hotel.rating) : 4.5,
                  amenities: hotel.amenities || [],
                  rooms: []
                }
              }
            })
          )
          setHotels(hotelsWithRooms)
        }
      } catch (error: any) {
        console.error('Error loading hotels:', error)
        toast.error('Failed to load hotels')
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

  const [filters, setFilters] = useState<FilterState>({
    priceRange: [0, 100000],
    amenities: [],
    minRating: 0,
    searchQuery: '',
    selectedState: ''
  })
  
  const [maxPrice, setMaxPrice] = useState(100000)

  const [isFilterOpen, setIsFilterOpen] = useState(false)
  
  // Favorites for current user
  const favoriteHotelIds = userId ? byUser[userId] || [] : []

  /** Available amenities from all hotels */
  const allAmenities = useMemo(() => {
    const amenitiesSet = new Set<string>()
    hotels.forEach(hotel => {
      if (hotel.amenities && Array.isArray(hotel.amenities)) {
        hotel.amenities.forEach((amenity: string) => amenitiesSet.add(amenity))
      }
    })
    return Array.from(amenitiesSet).sort()
  }, [])

  /** Filter hotels based on current filters */
  const filteredHotels = useMemo(() => {
    return hotels.filter(hotel => {
      // Price filter - use minimum room price
      if (hotel.rooms && hotel.rooms.length > 0) {
        const minPrice = Math.min(...hotel.rooms.map((r: any) => r.pricePerNightINR || 0))
        if (minPrice < filters.priceRange[0] || minPrice > filters.priceRange[1]) {
          return false
        }
      }

      // Rating filter
      if (hotel.rating < filters.minRating) {
        return false
      }

      // Search query filter
      if (filters.searchQuery && !hotel.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
          !hotel.city.toLowerCase().includes(filters.searchQuery.toLowerCase())) {
        return false
      }

      // State filter
      if (filters.selectedState && hotel.state !== filters.selectedState) {
        return false
      }

      // Amenities filter
      if (filters.amenities.length > 0 && hotel.amenities) {
        const hasAllAmenities = filters.amenities.every(amenity => 
          hotel.amenities.includes(amenity as any)
        )
        if (!hasAllAmenities) return false
      }

      return true
    })
  }, [hotels, filters])

  /** Handle amenity toggle */
  const handleAmenityToggle = (amenity: string) => {
    setFilters(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  /** Clear all filters */
  const clearAllFilters = () => {
    setMaxPrice(100000)
    setFilters({
      priceRange: [0, 100000],
      amenities: [],
      minRating: 0,
      searchQuery: '',
      selectedState: ''
    })
  }
  /** Remove specific filter */
  const removeFilter = (type: keyof FilterState, value?: string) => {
    if (type === 'priceRange') {
      setMaxPrice(100000)
      setFilters(prev => ({ ...prev, priceRange: [0, 100000] }))
    } else if (type === 'amenities' && value) {
      setFilters(prev => ({ 
        ...prev, 
        amenities: prev.amenities.filter(a => a !== value) 
      }))
    } else if (type === 'minRating') {
      setFilters(prev => ({ ...prev, minRating: 0 }))
    } else if (type === 'searchQuery') {
      setFilters(prev => ({ ...prev, searchQuery: '' }))
    } else if (type === 'selectedState') {
      setFilters(prev => ({ ...prev, selectedState: '' }))
    }
  }

  /** Check if any filters are active */
  const hasActiveFilters = filters.priceRange[1] < 100000 || 
    filters.amenities.length > 0 || 
    filters.minRating > 0 || 
    filters.searchQuery || 
    filters.selectedState

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Perfect Stay</h1>
          <p className="text-gray-600">Discover amazing hotels across India</p>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search hotels or locations..."
                value={filters.searchQuery}
                onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
                className="pl-10"
              />
            </div>

            {/* State Filter */}
            <div className="lg:w-48">
              <StateFilter
                states={Array.from(new Set(hotels.map(h => h.state))).sort()}
                value={filters.selectedState}
                onChange={(state) => setFilters(prev => ({ ...prev, selectedState: state }))}
              />
            </div>

            {/* Filter Button */}
            <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="bg-transparent gap-2">
                  <Filter className="h-4 w-4" />
                  Filters
                  {hasActiveFilters && (
                    <Badge variant="secondary" className="h-5 w-5 p-0 flex items-center justify-center">
                      {filters.amenities.length + (filters.minRating > 0 ? 1 : 0) + (filters.priceRange[0] > 0 || filters.priceRange[1] < 100000 ? 1 : 0)}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="w-full sm:max-w-md overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                
                <div className="space-y-6 mt-6">
                  {/* Price Range */}
                  <div>
                    <Label className="text-base font-medium mb-4 block">Maximum Price</Label>
                    <div className="space-y-4">
                      <Slider
                        value={[maxPrice]}
                        onValueChange={(value) => {
                          const newMaxPrice = value[0]
                          setMaxPrice(newMaxPrice)
                          setFilters(prev => ({ ...prev, priceRange: [0, newMaxPrice] }))
                        }}
                        max={100000}
                        step={500}
                        className="my-6"
                      />
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>₹0</span>
                        <span>₹{maxPrice.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Minimum Rating */}
                  <div>
                    <Label className="text-base font-medium mb-4 block">Minimum Rating</Label>
                    <div className="space-y-2">
                      {[0, 1, 2, 3, 4, 5].map(rating => (
                        <div key={rating} className="flex items-center space-x-2">
                          <Checkbox
                            id={`rating-${rating}`}
                            checked={filters.minRating === rating}
                            onCheckedChange={() => setFilters(prev => ({ ...prev, minRating: rating }))}
                          />
                          <Label htmlFor={`rating-${rating}`} className="text-sm">
                            {rating === 0 ? 'Any rating' : `${rating}+ stars`}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Amenities */}
                  <div>
                    <Label className="text-base font-medium mb-4 block">Amenities</Label>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {allAmenities.map(amenity => (
                        <div key={amenity} className="flex items-center space-x-2">
                          <Checkbox
                            id={`amenity-${amenity}`}
                            checked={filters.amenities.includes(amenity)}
                            onCheckedChange={() => handleAmenityToggle(amenity)}
                          />
                          <Label htmlFor={`amenity-${amenity}`} className="text-sm capitalize">
                            {amenity}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <Button 
                      variant="outline" 
                      className="bg-transparent flex-1" 
                      onClick={clearAllFilters}
                    >
                      Clear All
                    </Button>
                    <Button 
                      className="flex-1" 
                      onClick={() => setIsFilterOpen(false)}
                    >
                      Apply Filters
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
          {/* Active Filters */}
          {hasActiveFilters && (
            <div className="mt-4 flex flex-wrap gap-2">
              {filters.priceRange[1] < 100000 && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Max Price: ₹{filters.priceRange[1].toLocaleString()}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => removeFilter('priceRange')}
                  />
                </Badge>
              )}

              {filters.minRating > 0 && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {filters.minRating}+ Stars
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => removeFilter('minRating')}
                  />
                </Badge>
              )}

              {filters.amenities.map(amenity => (
                <Badge key={amenity} variant="secondary" className="flex items-center gap-1 capitalize">
                  {amenity}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => removeFilter('amenities', amenity)}
                  />
                </Badge>
              ))}

              {filters.selectedState && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {filters.selectedState}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => removeFilter('selectedState')}
                  />
                </Badge>
              )}

              {filters.searchQuery && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Search: "{filters.searchQuery}"
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => removeFilter('searchQuery')}
                  />
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Results */}
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">
            {filteredHotels.length} {filteredHotels.length === 1 ? 'Hotel' : 'Hotels'} Found
          </h2>
          {hasActiveFilters && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={clearAllFilters}
              className="text-gray-600 hover:text-gray-900"
            >
              Clear All Filters
            </Button>
          )}
        </div>

        {/* Hotel Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading hotels...</p>
          </div>
        ) : filteredHotels.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHotels.map(hotel => (
              <HotelCard 
                key={hotel.id} 
                hotel={hotel} 
                isFavorite={favoriteHotelIds.includes(hotel.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Search className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hotels found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your filters or search terms</p>
            <Button onClick={clearAllFilters}>Clear All Filters</Button>
          </div>
        )}
      </div>
    </div>
  )
}