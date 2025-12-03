/**
 * components/admin/AdminHotelsTable.tsx
 * Hotels management table with add/edit capabilities
 */

import React, { useState, useRef, useEffect } from 'react'
import { Plus, Search, Edit, Trash2, Upload, X, Link as LinkIcon } from 'lucide-react'
import { toast } from 'sonner'
import { adminAPI } from '../../services/api'

interface RoomType {
  name: string
  price: string
  capacity: string
  description: string
  image: string
  showUrlInput: boolean
  roomCount: string
}

interface Addon {
  name: string
  price: string
  billingType: 'perStay' | 'perNightPerGuest' | 'perNightPerRoom'
}

interface Hotel {
  id: string
  name: string
  city: string
  state: string
  address: string
  description?: string
  rating?: number
  images?: string[]
  roomTypes?: RoomType[]
}

export default function AdminHotelsTable() {
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [showForm, setShowForm] = useState(false)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [editingHotelId, setEditingHotelId] = useState<string | null>(null)
  
  // Hotel images state
  const [hotelImageUrls, setHotelImageUrls] = useState<string[]>([])
  const [currentHotelImageUrl, setCurrentHotelImageUrl] = useState('')
  const [showHotelUrlInput, setShowHotelUrlInput] = useState(false)
  const hotelFileInputRef = useRef<HTMLInputElement>(null)
  
  // Room types state
  const [numberOfRoomTypes, setNumberOfRoomTypes] = useState<number>(1)
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([
    { name: '', price: '', capacity: '2', description: '', image: '', showUrlInput: false, roomCount: '10' }
  ])
  const roomTypeFileInputRefs = useRef<(HTMLInputElement | null)[]>([])
  
  // Addons state
  const [addons, setAddons] = useState<Addon[]>([
    { name: 'All meals package', price: '1100', billingType: 'perNightPerGuest' },
    { name: 'Extra bed', price: '600', billingType: 'perNightPerRoom' }
  ])

  // Amenities selection (available options)
  const AMENITY_OPTIONS = [
    'WiFi','Pool','Spa','Gym','Parking','Restaurant','Bar','Breakfast','Air Conditioning','Beach','Lake View','Mountain View'
  ] as const
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([])
  
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    state: '',
    address: '',
    description: '',
    rating: '4.5',
    mapImage: '',
    mapUrl: '',
  })

  // Load hotels on mount
  useEffect(() => {
    loadHotels()
  }, [])

  const loadHotels = async () => {
    try {
      setLoading(true)
      const data = await adminAPI.getAllHotels()
      setHotels(data)
    } catch (error: any) {
      console.error('Error loading hotels:', error)
      toast.error(error.message || 'Failed to load hotels')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.city || !formData.state || !formData.address) {
      toast.error('Please fill in all required fields')
      return
    }

    if (hotelImageUrls.length === 0) {
      toast.error('Please add at least one hotel image')
      return
    }

    // Validate room types
    for (let i = 0; i < roomTypes.length; i++) {
      if (!roomTypes[i].name.trim()) {
        toast.error(`Please enter a name for room type ${i + 1}`)
        return
      }
      if (!roomTypes[i].price || parseFloat(roomTypes[i].price) <= 0) {
        toast.error(`Please enter a valid price for room type ${i + 1}`)
        return
      }
      if (!roomTypes[i].capacity || parseInt(roomTypes[i].capacity) <= 0) {
        toast.error(`Please enter a valid capacity for room type ${i + 1}`)
        return
      }
      if (!roomTypes[i].image) {
        toast.error(`Please add an image for room type ${i + 1}`)
        return
      }
    }

    // Validate addons (only if there are any)
    if (addons.length > 0) {
      for (let i = 0; i < addons.length; i++) {
        if (!addons[i].name.trim()) {
          toast.error(`Please enter a name for addon ${i + 1}`)
          return
        }
        if (!addons[i].price || parseFloat(addons[i].price) <= 0) {
          toast.error(`Please enter a valid price for addon ${i + 1}`)
          return
        }
        if (!addons[i].billingType) {
          toast.error(`Please select a billing type for addon ${i + 1}`)
          return
        }
      }
    }

    try {
      setLoading(true)
      
      const hotelData = {
        ...formData,
        rating: parseFloat(formData.rating),
        amenities: selectedAmenities,
        hotelImages: hotelImageUrls,
        roomTypes: roomTypes.map(rt => ({
          name: rt.name,
          price: parseFloat(rt.price),
          capacity: parseInt(rt.capacity),
          description: rt.description,
          image: rt.image,
          roomCount: parseInt(rt.roomCount)
        })),
        addons: addons.map(addon => ({
          name: addon.name,
          price: parseFloat(addon.price),
          billingType: addon.billingType
        }))
      }

      if (editingHotelId) {
        // Update existing hotel
        await adminAPI.updateHotel(editingHotelId, hotelData)
        toast.success('Hotel updated successfully!')
      } else {
        // Create new hotel
        await adminAPI.createHotel(hotelData)
        toast.success('Hotel added successfully!')
      }
      
      setShowForm(false)
      setEditingHotelId(null)
      setFormData({ name: '', city: '', state: '', address: '', description: '', rating: '4.5', mapImage: '', mapUrl: '' })
  setSelectedAmenities([])
      setHotelImageUrls([])
      setCurrentHotelImageUrl('')
      setNumberOfRoomTypes(1)
      setRoomTypes([{ name: '', price: '', capacity: '2', description: '', image: '', showUrlInput: false, roomCount: '10' }])
      setAddons([
        { name: 'All meals package', price: '1100', billingType: 'perNightPerGuest' },
        { name: 'Extra bed', price: '600', billingType: 'perNightPerRoom' }
      ])
      
      // Reload hotels list
      await loadHotels()
    } catch (error: any) {
      console.error('Error saving hotel:', error)
      toast.error(error.message || 'Failed to save hotel')
    } finally {
      setLoading(false)
    }
  }

  const handleAddHotelImage = () => {
    const url = currentHotelImageUrl.trim()
    if (!url) {
      toast.error('Please enter an image URL')
      return
    }
    
    // Basic URL validation
    try {
      new URL(url)
      if (!url.match(/\.(jpg|jpeg|png|webp|gif)$/i)) {
        toast.warning('URL should point to an image file (jpg, png, webp, gif)')
      }
      setHotelImageUrls([...hotelImageUrls, url])
      setCurrentHotelImageUrl('')
      setShowHotelUrlInput(false)
      toast.success('Hotel image added')
    } catch {
      toast.error('Please enter a valid URL')
    }
  }

  const handleHotelFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image file`)
        return
      }

      // Check file size (max 2MB per image)
      if (file.size > 2 * 1024 * 1024) {
        toast.error(`${file.name} is too large. Max size: 2MB`)
        return
      }

      // Convert to base64 data URL for preview
      const reader = new FileReader()
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string
        setHotelImageUrls((prev) => [...prev, dataUrl])
        toast.success(`${file.name} added to hotel images`)
      }
      reader.onerror = () => {
        toast.error(`Failed to read ${file.name}`)
      }
      reader.readAsDataURL(file)
    })

    // Reset file input
    if (hotelFileInputRef.current) {
      hotelFileInputRef.current.value = ''
    }
  }

  const handleRemoveHotelImage = (index: number) => {
    setHotelImageUrls(hotelImageUrls.filter((_, i) => i !== index))
    toast.success('Hotel image removed')
  }

  // Room types handlers
  const handleNumberOfRoomTypesChange = (value: string) => {
    const num = parseInt(value) || 1
    const clampedNum = Math.max(1, Math.min(10, num)) // Limit between 1-10
    setNumberOfRoomTypes(clampedNum)
    
    // Adjust room types array
    if (clampedNum > roomTypes.length) {
      // Add new room types
      const newRoomTypes = [...roomTypes]
      for (let i = roomTypes.length; i < clampedNum; i++) {
        newRoomTypes.push({ name: '', price: '', capacity: '2', description: '', image: '', showUrlInput: false, roomCount: '10' })
      }
      setRoomTypes(newRoomTypes)
    } else if (clampedNum < roomTypes.length) {
      // Remove excess room types
      setRoomTypes(roomTypes.slice(0, clampedNum))
    }
  }

  const updateRoomType = (index: number, field: keyof RoomType, value: string | boolean) => {
    const updated = [...roomTypes]
    updated[index] = { ...updated[index], [field]: value }
    setRoomTypes(updated)
  }

  const handleRoomTypeImageUrl = (index: number, url: string) => {
    if (!url.trim()) {
      toast.error('Please enter an image URL')
      return
    }
    
    try {
      new URL(url)
      if (!url.match(/\.(jpg|jpeg|png|webp|gif)$/i)) {
        toast.warning('URL should point to an image file (jpg, png, webp, gif)')
      }
      updateRoomType(index, 'image', url)
      updateRoomType(index, 'showUrlInput', false)
      toast.success('Image added to room type')
    } catch {
      toast.error('Please enter a valid URL')
    }
  }

  const handleRoomTypeFileUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file')
      return
    }

    // Check file size (max 2MB per image)
    if (file.size > 2 * 1024 * 1024) {
      toast.error(`${file.name} is too large. Max size: 2MB`)
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string
      updateRoomType(index, 'image', dataUrl)
      toast.success('Image added to room type')
    }
    reader.onerror = () => {
      toast.error('Failed to read image')
    }
    reader.readAsDataURL(file)

    // Reset file input
    if (roomTypeFileInputRefs.current[index]) {
      roomTypeFileInputRefs.current[index]!.value = ''
    }
  }

  // Addon handlers
  const addAddon = () => {
    setAddons([...addons, { name: '', price: '', billingType: 'perStay' }])
  }

  const removeAddon = (index: number) => {
    setAddons(addons.filter((_, i) => i !== index))
    toast.success('Addon removed')
  }

const updateAddon = (index: number, field: keyof Addon, value: string) => {
  const updated = [...addons]
  updated[index] = { ...updated[index], [field]: value }
  setAddons(updated)
}

const handleEdit = async (hotelId: string) => {
    try {
      setLoading(true)
      // Fetch hotel details
      const hotel = hotels.find(h => h.id === hotelId)
      if (!hotel) {
        toast.error('Hotel not found')
        return
      }

      // Get full hotel details with room types
      const response = await fetch(`http://localhost:8000/api/hotels/${hotelId}`)
      const data = await response.json()
      
      if (data.status === 'SUCCESS') {
        const hotelData = data.hotel
        
        // Set form data
        setFormData({
          name: hotelData.name,
          city: hotelData.city,
          state: hotelData.state,
          address: hotelData.address,
          description: hotelData.description || '',
          rating: hotelData.rating ? hotelData.rating.toString() : '4.5',
          mapImage: hotelData.mapImage || '',
          mapUrl: hotelData.mapUrl || '',
        })

        // Set hotel images
        const images = hotelData.images ? JSON.parse(hotelData.images) : []
        setHotelImageUrls(images)

        // Set room types
        const rooms = hotelData.rooms || []
        if (rooms.length > 0) {
          const roomTypesData = rooms.map((room: any) => ({
            name: room.roomType || '',
            price: room.pricePerNightINR ? room.pricePerNightINR.toString() : '',
            capacity: room.capacity ? room.capacity.toString() : '2',
            description: room.description || '',
            image: room.images ? JSON.parse(room.images)[0] || '' : '',
            showUrlInput: false,
            roomCount: room.roomCount ? room.roomCount.toString() : '10'
          }))
          setRoomTypes(roomTypesData)
          setNumberOfRoomTypes(roomTypesData.length)
        }

        // Set addons
        const addonsData = hotelData.addons || []
        if (addonsData.length > 0) {
          const addonsFormatted = addonsData.map((addon: any) => ({
            name: addon.addon_name || '',
            price: addon.addon_price ? addon.addon_price.toString() : '',
            billingType: addon.billing_type || 'perStay'
          }))
          setAddons(addonsFormatted)
        } else {
          // Set default addons if none exist
          setAddons([
            { name: 'All meals package', price: '1100', billingType: 'perNightPerGuest' },
            { name: 'Extra bed', price: '600', billingType: 'perNightPerRoom' }
          ])
        }

        // Set amenities (if present)
        const hotelAmenities = hotelData.amenities
        if (hotelAmenities) {
          try {
            const parsed = typeof hotelAmenities === 'string' ? JSON.parse(hotelAmenities) : hotelAmenities
            setSelectedAmenities(Array.isArray(parsed) ? parsed : [])
          } catch {
            setSelectedAmenities([])
          }
        } else {
          setSelectedAmenities([])
        }

        setEditingHotelId(hotelId)
        setShowForm(true)
      }
    } catch (error: any) {
      console.error('Error loading hotel:', error)
      toast.error('Failed to load hotel details')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (hotelId: string, hotelName: string) => {
    if (!confirm(`Are you sure you want to delete "${hotelName}"? This action cannot be undone.`)) {
      return
    }

    try {
      setLoading(true)
      await adminAPI.deleteHotel(hotelId)
      toast.success('Hotel deleted successfully!')
      await loadHotels()
    } catch (error: any) {
      console.error('Error deleting hotel:', error)
      if (error.message.includes('existing bookings')) {
        toast.error('Cannot delete hotel with existing bookings')
      } else {
        toast.error(error.message || 'Failed to delete hotel')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleCancelEdit = () => {
    setShowForm(false)
    setEditingHotelId(null)
    setFormData({ name: '', city: '', state: '', address: '', description: '', rating: '4.5', mapImage: '', mapUrl: '' })
    setHotelImageUrls([])
    setCurrentHotelImageUrl('')
    setNumberOfRoomTypes(1)
    setRoomTypes([{ name: '', price: '', capacity: '2', description: '', image: '', showUrlInput: false, roomCount: '10' }])
    setAddons([
      { name: 'All meals package', price: '1100', billingType: 'perNightPerGuest' },
      { name: 'Extra bed', price: '600', billingType: 'perNightPerRoom' }
    ])
  }

  const filteredHotels = hotels.filter((h) =>
    h.name.toLowerCase().includes(query.toLowerCase()) ||
    h.city.toLowerCase().includes(query.toLowerCase()) ||
    h.state.toLowerCase().includes(query.toLowerCase())
  )

    // Remove this function as it's not needed - room images are handled in roomTypes state

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      {/* Header */}
      <div className="flexd gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full max-w-md items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2">
          <Search className="h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search hotels by name, city, state"
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500"
            aria-label="Search hotels"
          />
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add Hotel
        </button>
      </div>

      {/* Add Hotel Form */}
      {showForm && (
        <div className="border-b border-slate-200 bg-slate-50 p-4">
          <h3 className="text-base font-medium text-slate-900 mb-4">
            {editingHotelId ? 'Edit Hotel' : 'Add New Hotel'}
          </h3>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Hotel Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="The Grand Palace"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                City <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Mumbai"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                State <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Maharashtra"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="123 Main Street"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Brief description of the hotel..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Rating <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="4.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Map Image URL
              </label>
              <input
                type="url"
                value={formData.mapImage}
                onChange={(e) => setFormData({ ...formData, mapImage: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://example.com/map.jpg (optional)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Custom Map URL
              </label>
              <input
                type="url"
                value={formData.mapUrl}
                onChange={(e) => setFormData({ ...formData, mapUrl: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://maps.app.goo.gl/... (optional)"
              />
              <p className="text-xs text-slate-500 mt-1">Paste your Google Maps share link here</p>
            </div>

            {/* Hotel Images */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Hotel Images <span className="text-red-500">*</span>
              </label>
              <p className="text-xs text-slate-500 mb-2">General images of the hotel (exterior, lobby, amenities, etc.)</p>
              <div className="space-y-3">
                <input
                  type="file"
                  ref={hotelFileInputRef}
                  onChange={handleHotelFileUpload}
                  accept="image/*"
                  multiple
                  className="hidden"
                />
                
                <div className="flex gap-2">
                  {!showHotelUrlInput ? (
                    <>
                      <button
                        type="button"
                        onClick={() => hotelFileInputRef.current?.click()}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50"
                      >
                        <Upload className="h-4 w-4" />
                        Upload from Device
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowHotelUrlInput(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50"
                      >
                        <LinkIcon className="h-4 w-4" />
                        URL
                      </button>
                    </>
                  ) : (
                    <>
                      <input
                        type="url"
                        value={currentHotelImageUrl}
                        onChange={(e) => setCurrentHotelImageUrl(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddHotelImage())}
                        className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="https://example.com/hotel-exterior.jpg"
                      />
                      <button
                        type="button"
                        onClick={handleAddHotelImage}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-600 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowHotelUrlInput(false)
                          setCurrentHotelImageUrl('')
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>

                {/* Hotel Image previews */}
                {hotelImageUrls.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {hotelImageUrls.map((url, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={url}
                          alt={`Hotel ${index + 1}`}
                          className="w-full h-32 object-cover rounded-md border border-slate-200"
                          onError={(e) => {
                            const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'>"
                              + "<rect width='100%' height='100%' fill='#e5e7eb'/>"
                              + "<text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#6b7280' font-family='Arial, Helvetica, sans-serif' font-size='18'>Invalid Image</text>"
                              + "</svg>";
                            e.currentTarget.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveHotelImage(index)}
                          className="absolute top-1 right-1 rounded-full bg-red-500 p-1 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          aria-label="Remove image"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        <div className="absolute bottom-1 left-1 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
                          #{index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Room Types Section */}
            <div className="sm:col-span-2">
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Room Types</h3>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Number of Room Types <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={numberOfRoomTypes}
                    onChange={(e) => handleNumberOfRoomTypesChange(e.target.value)}
                    className="w-32 rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-slate-500 mt-1">Maximum 10 room types</p>
                </div>

                <div className="space-y-6">
                  {roomTypes.map((roomType, index) => (
                    <div key={index} className="border border-slate-200 rounded-lg p-4 bg-slate-50">
                      <h4 className="font-medium text-slate-900 mb-3">Room Type {index + 1}</h4>
                      
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Room Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={roomType.name}
                            onChange={(e) => updateRoomType(index, 'name', e.target.value)}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., Deluxe Room, Suite, Standard Room"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Price per Night (₹) <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={roomType.price}
                            onChange={(e) => updateRoomType(index, 'price', e.target.value)}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="2500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Room Capacity <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={roomType.capacity}
                            onChange={(e) => updateRoomType(index, 'capacity', e.target.value)}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="2"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Number of Rooms <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={roomType.roomCount}
                            onChange={(e) => updateRoomType(index, 'roomCount', e.target.value)}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="10"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Room Description
                          </label>
                          <textarea
                            value={roomType.description}
                            onChange={(e) => updateRoomType(index, 'description', e.target.value)}
                            rows={2}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Details about this room type..."
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Room Image <span className="text-red-500">*</span>
                          </label>
                          
                          <input
                            type="file"
                            ref={(el) => { roomTypeFileInputRefs.current[index] = el }}
                            onChange={(e) => handleRoomTypeFileUpload(index, e)}
                            accept="image/*"
                            className="hidden"
                          />

                          {!roomType.image ? (
                            <div className="flex gap-2">
                              {!roomType.showUrlInput ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => roomTypeFileInputRefs.current[index]?.click()}
                                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-white"
                                  >
                                    <Upload className="h-4 w-4" />
                                    Upload Image
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateRoomType(index, 'showUrlInput', true)}
                                    className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-white"
                                  >
                                    <LinkIcon className="h-4 w-4" />
                                    URL
                                  </button>
                                </>
                              ) : (
                                <>
                                  <input
                                    type="url"
                                    placeholder="https://example.com/room.jpg"
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault()
                                        handleRoomTypeImageUrl(index, e.currentTarget.value)
                                      }
                                    }}
                                    className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  />
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      const input = e.currentTarget.previousElementSibling as HTMLInputElement
                                      handleRoomTypeImageUrl(index, input.value)
                                    }}
                                    className="inline-flex items-center gap-1 rounded-md bg-slate-600 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
                                  >
                                    Add
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateRoomType(index, 'showUrlInput', false)}
                                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-white"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                            </div>
                          ) : (
                            <div className="relative inline-block">
                              <img
                                src={roomType.image}
                                alt={roomType.name || `Room type ${index + 1}`}
                                className="w-full h-40 object-cover rounded-md border border-slate-200"
                                onError={(e) => {
                                  const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'>"
                                    + "<rect width='100%' height='100%' fill='#e5e7eb'/>"
                                    + "<text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#6b7280' font-family='Arial, Helvetica, sans-serif' font-size='18'>Invalid Image</text>"
                                    + "</svg>";
                                  e.currentTarget.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
                                }}
                              />
                              <button
                                type="button"
                                onClick={() => updateRoomType(index, 'image', '')}
                                className="absolute top-2 right-2 rounded-full bg-red-500 p-1.5 text-white hover:bg-red-600"
                                aria-label="Remove image"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Addons Section */}
            <div className="sm:col-span-2">
              <div className="border-t pt-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">Add-ons Configuration</h3>
                    <p className="text-xs text-slate-500 mt-1">Set custom pricing for add-ons like meals, extra bed, etc.</p>
                  </div>
                  <button
                    type="button"
                    onClick={addAddon}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700"
                  >
                    <Plus className="h-4 w-4" />
                    Add Addon
                  </button>
                </div>

                <div className="space-y-4">
                  {addons.map((addon, index) => (
                    <div key={index} className="border border-slate-200 rounded-lg p-4 bg-slate-50">
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-medium text-slate-900">Add-on {index + 1}</h4>
                        <button
                          type="button"
                          onClick={() => removeAddon(index)}
                          className="text-red-600 hover:text-red-700"
                          aria-label="Remove addon"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      
                      <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Add-on Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={addon.name}
                            onChange={(e) => updateAddon(index, 'name', e.target.value)}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., All meals package, Extra bed"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Price (₹) <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={addon.price}
                            onChange={(e) => updateAddon(index, 'price', e.target.value)}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="1100"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Billing Type <span className="text-red-500">*</span>
                          </label>
                          <select
                            value={addon.billingType}
                            onChange={(e) => updateAddon(index, 'billingType', e.target.value)}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="perStay">Per Stay</option>
                            <option value="perNightPerGuest">Per Night Per Guest</option>
                            <option value="perNightPerRoom">Per Night Per Room</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Amenities Section */}
            <div className="sm:col-span-2">
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-3">Amenities</h3>
                <p className="text-xs text-slate-500 mb-3">Select available amenities for this hotel</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {AMENITY_OPTIONS.map((amenity) => (
                    <label key={amenity} className="inline-flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedAmenities.includes(amenity)}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedAmenities(prev => [...prev, amenity])
                          else setSelectedAmenities(prev => prev.filter(a => a !== amenity))
                        }}
                        className="h-4 w-4"
                      />
                      <span className="text-slate-700">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="sm:col-span-2 flex gap-2 justify-end">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex items-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (editingHotelId ? 'Updating...' : 'Adding...') : (editingHotelId ? 'Update Hotel' : 'Add Hotel')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Hotels Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-600">Name</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-600">Location</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-600">Rating</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {filteredHotels.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-sm text-slate-700">
                  No hotels found. Click "Add Hotel" to create one.
                </td>
              </tr>
            ) : (
              filteredHotels.map((hotel) => (
                <tr key={hotel.id}>
                  <td className="px-4 py-3 text-sm font-medium text-slate-900">{hotel.name}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {hotel.city}, {hotel.state}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {hotel.rating ? `${hotel.rating.toFixed(1)} ⭐` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right text-sm">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(hotel.id)}
                        disabled={loading}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-slate-800 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Edit hotel"
                      >
                        <Edit className="h-4 w-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(hotel.id, hotel.name)}
                        disabled={loading}
                        className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Delete hotel"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 p-4 text-sm text-slate-700">
        {filteredHotels.length} hotel{filteredHotels.length === 1 ? '' : 's'}
      </div>
    </div>
  )
}
