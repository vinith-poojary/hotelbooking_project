/**  
 * data/hotels.ts  
 * Sample hotel data for major Indian states with images, rooms, and amenities.  
 */

export type Amenity =
  | 'WiFi' | 'Pool' | 'Spa' | 'Gym' | 'Parking' | 'Restaurant' | 'Bar'
  | 'Breakfast' | 'Air Conditioning' | 'Beach' | 'Lake View' | 'Mountain View';

export interface RoomType {
  /** Room type unique id within hotel. */
  id: string;
  /** Human-friendly name like Deluxe Room. */
  name: string;
  /** Base price per night in INR. */
  pricePerNightINR: number;
  /** Max adults and children per room. */
  capacityAdults: number;
  capacityChildren: number;
  /** Total stock of this room type in the property. */
  stock: number;
  /** Room-specific amenities. */
  amenities: Amenity[];
  /** Example images for the room. */
  images: string[];
}

export interface Hotel {
  /** Global hotel id. */
  id: string;
  name: string;
  state: string;
  city: string;
  address: string;
  rating: number; // 0-5
  description: string;
  amenities: Amenity[];
  images: string[];
  rooms: RoomType[];
  /** Short location map placeholder; optional. */
  mapImage?: string;
}

/**  
 * Use sider.ai/autoimage placeholder URLs per spec for stable previews.  
 */
export const HOTELS: Hotel[] = [
  {
    id: 'taj-mumbai',
    name: 'The Taj Mahal Palace',
    state: 'Maharashtra',
    city: 'Mumbai',
    address: 'Apollo Bandar, Colaba, Mumbai, Maharashtra 400001',
    rating: 4.8,
    description:
      'Iconic luxury hotel overlooking the Arabian Sea in the heart of Mumbai, blending heritage with world-class service.',
    amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar', 'Breakfast', 'Air Conditioning'],
    images: [
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/63235e89-f5bf-48b1-8c87-e8df35d21d27.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/3715bfce-726d-4cae-82c5-aa4e19f2a28f.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/97133c11-0b74-4b82-b0eb-ab63a55d1f62.jpg',
    ],
    rooms: [
      {
        id: 'deluxe-sea',
        name: 'Deluxe Sea View',
        pricePerNightINR: 18500,
        capacityAdults: 2,
        capacityChildren: 1,
        stock: 8,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/add0df74-607a-4159-9382-24f78f9c06e6.jpg'],
      },
      {
        id: 'luxury-suite',
        name: 'Luxury Suite',
        pricePerNightINR: 42000,
        capacityAdults: 3,
        capacityChildren: 1,
        stock: 4,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/6f1f5678-da2f-4c0c-964c-89813f7f8dc7.jpg'],
      },
    ],
  },
  {
    id: 'oberoi-udaivilas',
    name: 'The Oberoi Udaivilas',
    state: 'Rajasthan',
    city: 'Udaipur',
    address: 'Haridasji Ki Magri, Udaipur, Rajasthan 313001',
    rating: 4.9,
    description:
      'Palatial hotel on the banks of Lake Pichola with lush gardens, tranquil courtyards, and exquisite architecture.',
    amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Breakfast', 'Lake View'],
    images: [
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/c70c745a-26de-451d-81b2-cc9769664542.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/84eee361-c0ed-4e53-905c-3cd9eaf6ad4b.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/98147b71-a5d2-40a1-894b-4333d713bb30.jpg',
    ],
    rooms: [
      {
        id: 'premier-room',
        name: 'Premier Room',
        pricePerNightINR: 28000,
        capacityAdults: 2,
        capacityChildren: 1,
        stock: 10,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/57545192-8b55-427a-9473-d3cac342572a.jpg'],
      },
      {
        id: 'pool-suite',
        name: 'Private Pool Suite',
        pricePerNightINR: 65000,
        capacityAdults: 3,
        capacityChildren: 1,
        stock: 2,
        amenities: ['WiFi', 'Breakfast', 'Pool', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/dcd910fa-a792-4686-a17e-d1d0b5999180.jpg'],
      },
    ],
  },
  {
    id: 'kumarakom-lake',
    name: 'Kumarakom Lake Resort',
    state: 'Kerala',
    city: 'Kumarakom',
    address: 'Kumarakom North, Kottayam, Kerala 686563',
    rating: 4.7,
    description:
      'Backwater retreat with traditional Kerala architecture, serene canals, and Ayurvedic wellness.',
    amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Breakfast', 'Lake View'],
    images: [
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/1f98f867-c0e7-4f81-a863-6e6dcf5a470b.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/3efa3df1-23d9-4c55-ae81-9e65d87bd749.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/40c3bf4a-028c-4a79-b12e-73613f9423e6.jpg',
    ],
    rooms: [
      {
        id: 'heritage-room',
        name: 'Heritage Room',
        pricePerNightINR: 14500,
        capacityAdults: 2,
        capacityChildren: 1,
        stock: 12,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/a2c10341-f819-4106-a2cf-c93c690a3f60.jpg'],
      },
      {
        id: 'meandering-pool-villa',
        name: 'Meandering Pool Villa',
        pricePerNightINR: 32000,
        capacityAdults: 3,
        capacityChildren: 1,
        stock: 5,
        amenities: ['WiFi', 'Breakfast', 'Pool', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/51af1beb-b681-446c-a3bd-7bb776781970.jpg'],
      },
    ],
  },
  {
    id: 'w-goa',
    name: 'W Goa',
    state: 'Goa',
    city: 'Vagator',
    address: 'Vagator Beach, Goa 403509',
    rating: 4.6,
    description:
      'Chic beachfront resort at Vagator with upbeat vibe, ocean views, and nightlife access.',
    amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar', 'Beach', 'Breakfast'],
    images: [
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/794c3ca1-41ef-45bd-b4a3-9e2703fa76da.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/47b4dc04-906a-43ec-b1af-d1ecf279a046.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/061c4a8a-0251-4ed9-b427-dd4d3b6f2772.jpg',
    ],
    rooms: [
      {
        id: 'wonderful-room',
        name: 'Wonderful Room',
        pricePerNightINR: 16000,
        capacityAdults: 2,
        capacityChildren: 1,
        stock: 14,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/61461416-0569-467a-8f62-4e9ca3c0261d.jpg'],
      },
      {
        id: 'ocean-suite',
        name: 'Ocean View Suite',
        pricePerNightINR: 34000,
        capacityAdults: 3,
        capacityChildren: 1,
        stock: 6,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning', 'Beach'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/0cebafc7-1321-4b67-9242-56ade7ecd89e.jpg'],
      },
    ],
  },
  {
    id: 'itc-chola-chennai',
    name: 'ITC Grand Chola',
    state: 'Tamil Nadu',
    city: 'Chennai',
    address: '63 Mount Rd, Guindy, Chennai, Tamil Nadu 600032',
    rating: 4.6,
    description:
      'Majestic luxury hotel in Chennai with grand architecture and curated culinary experiences.',
    amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar', 'Breakfast'],
    images: [
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/aa25cbde-9d24-4bc9-b8c7-0629c850ae78.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/e7902a55-b7b5-4d48-9819-f0fc77f13432.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/723d5adc-8660-4b41-ac04-b1b853e84c14.jpg',
    ],
    rooms: [
      {
        id: 'executive-room',
        name: 'Executive Room',
        pricePerNightINR: 12000,
        capacityAdults: 2,
        capacityChildren: 1,
        stock: 18,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/a4e0b86a-e35e-4af0-adc3-f481c0977899.jpg'],
      },
      {
        id: 'chola-suite',
        name: 'Chola Suite',
        pricePerNightINR: 28000,
        capacityAdults: 3,
        capacityChildren: 1,
        stock: 5,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/3814cfbe-f903-46d6-8242-7e19ca681ddb.jpg'],
      },
    ],
  },
  {
    id: 'wildflower-hall',
    name: 'Wildflower Hall',
    state: 'Himachal Pradesh',
    city: 'Mashobra',
    address: 'Chharabra, Shimla, Himachal Pradesh 171012',
    rating: 4.8,
    description:
      'Himalayan retreat with cedar forests, mountain views, and tranquil luxury.',
    amenities: ['WiFi', 'Spa', 'Restaurant', 'Breakfast', 'Mountain View'],
    images: [
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/e188f443-3c73-4a1c-b72d-e6372fcfe0b0.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/35b4aa9b-2b44-4154-9782-4e5da29269d6.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/f7e62f63-69aa-4ce6-a6cf-4a249467586b.jpg',
    ],
    rooms: [
      {
        id: 'mountain-view-room',
        name: 'Mountain View Room',
        pricePerNightINR: 18000,
        capacityAdults: 2,
        capacityChildren: 1,
        stock: 10,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning', 'Mountain View'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/a21a1693-a103-4982-9928-752d81dd5a31.jpg'],
      },
      {
        id: 'lordly-suite',
        name: 'Highland Suite',
        pricePerNightINR: 36000,
        capacityAdults: 3,
        capacityChildren: 1,
        stock: 3,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning', 'Mountain View'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/e2ead674-f807-4653-bad8-643d73769d29.jpg'],
      },
    ],
  },
  {
    id: 'leela-bengaluru',
    name: 'The Leela Palace Bengaluru',
    state: 'Karnataka',
    city: 'Bengaluru',
    address: '23, HAL Old Airport Road, Bengaluru, Karnataka 560008',
    rating: 4.7,
    description:
      'Urban palace with lush gardens and refined luxury in Bengaluru’s tech hub.',
    amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar', 'Breakfast'],
    images: [
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/111a16e0-0c51-4f25-8cb8-cae59fe13d1f.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/9a4f400f-f6f8-470d-a9d4-848fe90ab314.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/19932831-3e4f-43d0-98a4-50b9c1a77c5e.jpg',
    ],
    rooms: [
      {
        id: 'premier-city',
        name: 'Premier City View',
        pricePerNightINR: 15000,
        capacityAdults: 2,
        capacityChildren: 1,
        stock: 16,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/6570db55-27d9-4051-b9b9-e42c58d10d98.jpg'],
      },
      {
        id: 'royal-suite',
        name: 'Royal Suite',
        pricePerNightINR: 38000,
        capacityAdults: 3,
        capacityChildren: 1,
        stock: 4,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/8449259b-1c5d-4c24-b18b-655ff8fcf3d1.jpg'],
      },
    ],
  },

  /* ——— New: Udupi & Malpe (Karnataka) ——— */
  {
    id: 'paradise-isle-udupi',
    name: 'Paradise Isle Beach Resort',
    state: 'Karnataka',
    city: 'Malpe',
    address: 'Malpe Beach, Udupi, Karnataka 576108',
    rating: 4.4,
    description:
      'Beachfront resort on Malpe Beach with sea views, pool, and easy access to St. Mary’s Island.',
    amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Bar', 'Breakfast', 'Beach', 'Parking', 'Air Conditioning'],
    images: [
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/bad6f028-1523-4044-b7e6-4784b4472c18.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/5dce6a0c-5c55-488a-aeb5-611a6acbc9a6.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/a6ab1a87-d7ef-4621-a362-a5f3d4d91ae9.jpg',
    ],
    rooms: [
      {
        id: 'sea-view-deluxe',
        name: 'Sea View Deluxe',
        pricePerNightINR: 8500,
        capacityAdults: 2,
        capacityChildren: 1,
        stock: 12,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning', 'Beach'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/7c02c1c9-40ba-4551-8467-d20639176620.jpg'],
      },
      {
        id: 'family-suite',
        name: 'Family Suite',
        pricePerNightINR: 14500,
        capacityAdults: 3,
        capacityChildren: 1,
        stock: 6,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning', 'Beach'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/08b679b3-e97d-48a2-9067-419a269e6d7a.jpg'],
      },
    ],
  },
  {
    id: 'ocean-pearl-udupi',
    name: 'The Ocean Pearl Udupi',
    state: 'Karnataka',
    city: 'Udupi',
    address: 'Near Old Taluk Office, Ajjarkad, Udupi, Karnataka 576101',
    rating: 4.5,
    description:
      'Modern city hotel in central Udupi with comfortable rooms and popular on-site dining.',
    amenities: ['WiFi', 'Restaurant', 'Breakfast', 'Parking', 'Air Conditioning', 'Gym'],
    images: [
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/3801f8c2-6a75-4a4d-bd3b-0389ed0a6af1.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/4a04c1c1-9dec-4f00-8a2e-fa4ebc5289f7.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/ba7972de-65e5-4e0e-b972-3dad39fbcb40.jpg',
    ],
    rooms: [
      {
        id: 'executive-room',
        name: 'Executive Room',
        pricePerNightINR: 6200,
        capacityAdults: 2,
        capacityChildren: 1,
        stock: 20,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/f826ac8d-8a74-4332-9645-c2685cdf6513.jpg'],
      },
      {
        id: 'club-suite',
        name: 'Club Suite',
        pricePerNightINR: 9800,
        capacityAdults: 3,
        capacityChildren: 1,
        stock: 6,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/cb533b91-a0c3-4e25-90d3-510c648d7ad7.jpg'],
      },
    ],
  },
  {
    id: 'samanvay-udupi',
    name: 'Samanvay Boutique Hotel Udupi',
    state: 'Karnataka',
    city: 'Udupi',
    address: 'Near Govinda Kalyana Mantapa, Kinnimulki, Udupi, Karnataka 576101',
    rating: 4.6,
    description:
      'Boutique stay with contemporary design close to Sri Krishna Matha and city attractions.',
    amenities: ['WiFi', 'Restaurant', 'Breakfast', 'Parking', 'Air Conditioning'],
    images: [
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/672cd7de-5772-48e8-9ed9-80ebcf85acd6.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/5547d17f-e7f3-4a7d-b412-0778913272a7.jpg',
      'https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/f7340075-01f8-4a05-8a3c-8ebcaafec9aa.jpg',
    ],
    rooms: [
      {
        id: 'classic-room',
        name: 'Classic Room',
        pricePerNightINR: 5400,
        capacityAdults: 2,
        capacityChildren: 1,
        stock: 18,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/62217322-4acb-44db-915c-72b038c02ef9.jpg'],
      },
      {
        id: 'boutique-suite',
        name: 'Boutique Suite',
        pricePerNightINR: 9200,
        capacityAdults: 3,
        capacityChildren: 1,
        stock: 5,
        amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
        images: ['https://pub-cdn.sider.ai/u/U0NWHZ6XEWJ/web-coder/68dd42446cd86d39750346f7/resource/bda4b3a9-27ee-4b74-b7d5-c6f47ddc2b36.jpg'],
      },
    ],
  },
];

export const STATES = Array.from(new Set(HOTELS.map(h => h.state))).sort();