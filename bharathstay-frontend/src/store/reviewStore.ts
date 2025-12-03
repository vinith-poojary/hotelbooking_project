//`src/store/reviewStore.ts`// 

import { create } from 'zustand';
import { reviewAPI, adminAPI } from '../services/api';
import { useAuthStore } from './authStore';

export interface Review {
  id: string;
  hotelId: string;
  author: string;
  title: string;
  comment: string;
  rating: number;
  verified: boolean;
  createdAt: string;
}

interface ReviewState {
  reviews: Review[];
  isLoading: boolean;
  
  addReview: (review: Omit<Review, 'id' | 'createdAt'>) => Promise<{ ok: boolean; error?: string }>;
  getReviewsByHotel: (hotelId: string) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;
  removeReview: (id: string) => Promise<void>;
  updateReview: (id: string, changes: Partial<Pick<Review, 'verified' | 'title' | 'comment' | 'rating'>>) => Promise<void>;
  getAllReviews: () => Promise<void>;
  hasUserReviewedHotel: (hotelId: string, userName: string) => boolean;
}

export const useReviewStore = create<ReviewState>((set, get) => ({
  reviews: [],
  isLoading: false,

  hasUserReviewedHotel: (hotelId: string, userName: string) => {
    return get().reviews.some(
      (review) => review.hotelId === hotelId && 
      review.author.toLowerCase() === userName.toLowerCase()
    );
  },

  addReview: async (review) => {
    set({ isLoading: true });
    try {
      // Validate rating before sending
      const rating = Number(review.rating);
      if (isNaN(rating) || rating < 1 || rating > 5) {
        set({ isLoading: false });
        return { ok: false, error: 'Rating must be between 1 and 5' };
      }

      const result = await reviewAPI.create({ ...review, rating });
      if (result.status === 'SUCCESS') {
        // After successful creation, fetch updated reviews for this hotel
        const updatedResult = await reviewAPI.getByHotel(review.hotelId);
        if (updatedResult.status === 'SUCCESS') {
          // Filter out invalid reviews
          const validReviews = (updatedResult.data || []).filter((r: Review) => {
            const rRating = Number(r.rating);
            return !isNaN(rRating) && rRating >= 1 && rRating <= 5;
          });
          set({ 
            reviews: validReviews,
            isLoading: false 
          });
        }
        return { ok: true };
      } else {
        set({ isLoading: false });
        return { ok: false, error: result.message || 'Failed to create review' };
      }
    } catch (error: any) {
      set({ isLoading: false });
      return { ok: false, error: error.message || 'Failed to submit review' };
    }
  },

  getReviewsByHotel: async (hotelId) => {
    set({ isLoading: true });
    try {
      const result = await reviewAPI.getByHotel(hotelId);
      if (result.status === 'SUCCESS') {
        // Filter out invalid reviews (rating must be between 1-5)
        const validReviews = (result.data || []).filter((review: Review) => {
          const rating = Number(review.rating);
          return !isNaN(rating) && rating >= 1 && rating <= 5;
        });
        set({ reviews: validReviews, isLoading: false });
      }
    } catch (error) {
      set({ isLoading: false });
    }
  },

  deleteReview: async (id) => {
    try {
      const user = useAuthStore.getState().currentUser;
      const isAdmin = !!(user && (user.isAdmin || user.role === 'admin'));
      if (isAdmin) {
        await adminAPI.deleteReview(id);
      } else {
        await reviewAPI.delete(id);
      }
      set((state) => ({
        reviews: state.reviews.filter((r) => r.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete review', error);
    }
  },

  removeReview: async (id) => {
    try {
      const user = useAuthStore.getState().currentUser;
      const isAdmin = !!(user && (user.isAdmin || user.role === 'admin'));
      if (isAdmin) {
        await adminAPI.deleteReview(id);
      } else {
        await reviewAPI.delete(id);
      }
      set((state) => ({
        reviews: state.reviews.filter((r) => r.id !== id)
      }));
    } catch (error) {
      console.error('Failed to remove review', error);
    }
  },

  updateReview: async (id, changes) => {
    try {
      const user = useAuthStore.getState().currentUser;
      const isAdmin = !!(user && (user.isAdmin || user.role === 'admin'));
      if (isAdmin) {
        await adminAPI.updateReview(id, changes);
        set((state) => ({
          reviews: state.reviews.map((r) => (r.id === id ? { ...r, ...changes } : r))
        }))
      } else {
        console.warn('Non-admin attempted to update a review. Ignored.');
      }
    } catch (error) {
      console.error('Failed to update review', error);
    }
  },

  getAllReviews: async () => {
    set({ isLoading: true });
    try {
      const user = useAuthStore.getState().currentUser;
      const isAdmin = !!(user && (user.isAdmin || user.role === 'admin'));
      if (!isAdmin) {
        set({ isLoading: false });
        return;
      }
      const result = await adminAPI.getAllReviews();
      if (result.status === 'SUCCESS') {
        const validReviews = (result.data || []).filter((review: Review) => {
          const rating = Number(review.rating);
          return !isNaN(rating) && rating >= 1 && rating <= 5;
        });
        set({ reviews: validReviews, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      set({ isLoading: false });
      console.error('Failed to fetch all reviews', error);
    }
  }
}));