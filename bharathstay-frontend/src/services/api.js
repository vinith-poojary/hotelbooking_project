/**
 * src/services/api.js
 * API service layer - handles all backend communication
 */

const API_BASE_URL ='http://localhost:8000/api';

// Helper to add authentication token to requests
function getAuthHeaders() {
  const token = localStorage.getItem('authToken');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
}

// Helper for error handling
async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'API error');
  }
  return data;
}

// ============================================
// AUTHENTICATION ENDPOINTS
// ============================================

export const authAPI = {
  register: async (name, email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, email, password })
    });
    return handleResponse(response);
  },

  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ email, password })
    });
    const data = await handleResponse(response);
    if (data.token) {
      localStorage.setItem('authToken', data.token);
    }
    return data;
  },

  logout: () => {
    localStorage.removeItem('authToken');
  },

  getCurrentUser: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },
   deleteAccount: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/delete`, {  // or your actual endpoint
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  forgotPassword: async (email) => {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ email })
    });
    return handleResponse(response);
  },

  resetPassword: async (token, newPassword) => {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ token, newPassword })
    });
    return handleResponse(response);
  },
};

// ============================================
// HOTEL ENDPOINTS
// ============================================

export const hotelAPI = {
  getAll: async (city = '', state = '') => {
    const params = new URLSearchParams();
    if (city) params.append('city', city);
    if (state) params.append('state', state);
    
    const response = await fetch(`${API_BASE_URL}/hotels?${params}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getById: async (hotelId) => {
    // Add timestamp to prevent caching
    const timestamp = new Date().getTime();
    const response = await fetch(`${API_BASE_URL}/hotels/${hotelId}?_t=${timestamp}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  search: async (query) => {
    const params = new URLSearchParams({ q: query });
    const response = await fetch(`${API_BASE_URL}/hotels/search?${params}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// ============================================
// BOOKING ENDPOINTS
// ============================================

export const bookingAPI = {
  create: async (bookingData) => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(bookingData)
    });
    return handleResponse(response);
  },

  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getById: async (bookingId) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  updateStatus: async (bookingId, status) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    return handleResponse(response);
  },

  // New method to get bookings for current authenticated user
  getUserBookings: async (userId) => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getAvailability: async (hotelId, checkIn, checkOut) => {
    const params = new URLSearchParams();
    params.append('hotelId', hotelId);
    params.append('checkIn', checkIn);
    params.append('checkOut', checkOut);
    
    const response = await fetch(`${API_BASE_URL}/bookings/availability?${params}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getAvailabilityByRoomType: async (hotelId, roomTypeId, checkIn, checkOut) => {
    const params = new URLSearchParams();
    params.append('hotelId', hotelId);
    params.append('roomTypeId', roomTypeId);
    params.append('checkIn', checkIn);
    params.append('checkOut', checkOut);
    
    const response = await fetch(`${API_BASE_URL}/bookings/availability?${params}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },
};


// ============================================
// REVIEW ENDPOINTS
// ============================================

export const reviewAPI = {
  create: async (reviewData) => {
    const response = await fetch(`${API_BASE_URL}/reviews`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(reviewData)
    });
    return handleResponse(response);
  },

  getByHotel: async (hotelId) => {
    const response = await fetch(`${API_BASE_URL}/reviews/hotel/${hotelId}`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  delete: async (reviewId) => {
    const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// ============================================
// ADMIN ENDPOINTS
// ============================================

export const adminAPI = {
  // Bookings
  getAllBookings: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/bookings`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Reviews
  getAllReviews: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/reviews`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },
  updateReview: async (id, payload) => {
    const response = await fetch(`${API_BASE_URL}/admin/reviews/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    return handleResponse(response);
  },
  deleteReview: async (id) => {
    const response = await fetch(`${API_BASE_URL}/admin/reviews/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Hotels
  createHotel: async (hotelData) => {
    const response = await fetch(`${API_BASE_URL}/admin/hotels`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(hotelData)
    });
    return handleResponse(response);
  },
  getAllHotels: async () => {
    const response = await fetch(`${API_BASE_URL}/admin/hotels`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },
  updateHotel: async (id, hotelData) => {
    const response = await fetch(`${API_BASE_URL}/admin/hotels/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(hotelData)
    });
    return handleResponse(response);
  },
  deleteHotel: async (id) => {
    const response = await fetch(`${API_BASE_URL}/admin/hotels/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

// ============================================
// FAVORITE ENDPOINTS
// ============================================

export const favoriteAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/favorites`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  add: async (hotelId) => {
    const response = await fetch(`${API_BASE_URL}/favorites/${hotelId}`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  remove: async (hotelId) => {
    const response = await fetch(`${API_BASE_URL}/favorites/${hotelId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};

export default {
  authAPI,
  hotelAPI,
  bookingAPI,
  reviewAPI,
  favoriteAPI,
  adminAPI
};