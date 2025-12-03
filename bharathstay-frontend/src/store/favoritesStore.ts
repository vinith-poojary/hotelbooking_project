import { create } from 'zustand';
import { favoriteAPI } from '../services/api';

interface FavoritesState {
  byUser: Record<string, string[]>;
  isLoading: boolean;
  getFavorites: (userId: string) => Promise<void>;
  toggle: (userId: string, hotelId: string) => Promise<void>;
  clear: (userId: string) => void;
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  byUser: {},
  isLoading: false,

  getFavorites: async (userId) => {
    set({ isLoading: true });
    try {
      // Debug: check token presence
      try { console.debug('[favorites] getFavorites userId=', userId, 'authTokenExists=', !!localStorage.getItem('authToken')); } catch(e) {}

      const result = await favoriteAPI.getAll();
      if (result.status === 'SUCCESS') {
        const hotelIds = (result.data || []).map((h: any) => h.id);
        set((state) => ({
          byUser: { ...state.byUser, [userId]: hotelIds },
          isLoading: false,
        }));
      }
    } catch (error) {
      console.error('Failed to fetch favorites', error);
      set({ isLoading: false });
    }
  },

  toggle: async (userId, hotelId) => {
    // Debug: log token presence and args
    try { console.debug('[favorites] toggle userId=', userId, 'hotelId=', hotelId, 'authTokenExists=', !!localStorage.getItem('authToken')); } catch (e) {}

    const state = get();
    const userFavs = state.byUser[userId] || [];
    const isFavorited = userFavs.includes(hotelId);

    try {
      if (isFavorited) {
        await favoriteAPI.remove(hotelId);
        set((s) => ({
          byUser: {
            ...s.byUser,
            [userId]: s.byUser[userId].filter((id) => id !== hotelId),
          },
        }));
      } else {
        await favoriteAPI.add(hotelId);
        set((s) => ({
          byUser: {
            ...s.byUser,
            [userId]: [...(s.byUser[userId] || []), hotelId],
          },
        }));
      }
    } catch (error) {
      console.error('Failed to toggle favorite', error);
      // Resync favorites from backend on error
      await get().getFavorites(userId);
    }
  },

  clear: (userId) => {
    set((state) => ({
      byUser: { ...state.byUser, [userId]: [] },
    }));
  },
}));
