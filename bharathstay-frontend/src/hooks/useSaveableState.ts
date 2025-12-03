/**
 * hooks/useSaveableState.ts
 * Custom hook for managing state with auto-save and manual save capabilities
 */

import { useState, useEffect } from 'react';

interface UseSaveableStateOptions<T> {
  /** Initial state value */
  initialState: T;
  /** Storage key for auto-saving */
  storageKey?: string;
  /** Whether to auto-save on changes */
  autoSave?: boolean;
  /** Debounce delay for auto-save in milliseconds */
  debounceMs?: number;
}

/**
 * useSaveableState Hook
 * Manages state with localStorage persistence and save functionality
 */
export function useSaveableState<T>({
  initialState,
  storageKey,
  autoSave = false,
  debounceMs = 1000
}: UseSaveableStateOptions<T>) {
  const [state, setState] = useState<T>(() => {
    // Load from localStorage if storageKey is provided
    if (storageKey) {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          return JSON.parse(saved);
        }
      } catch (error) {
        console.warn('Failed to load saved state:', error);
      }
    }
    return initialState;
  });

  const [isDirty, setIsDirty] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Auto-save effect
  useEffect(() => {
    if (!autoSave || !storageKey || !isDirty) return;

    const timeoutId = setTimeout(() => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state));
        setIsDirty(false);
        setLastSaved(new Date());
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
    }, debounceMs);

    return () => clearTimeout(timeoutId);
  }, [state, autoSave, storageKey, isDirty, debounceMs]);

  /**
   * Update state and mark as dirty
   */
  const updateState = (newState: T | ((prev: T) => T)) => {
    setState(newState);
    setIsDirty(true);
  };

  /**
   * Manual save function
   */
  const save = (customStorageKey?: string) => {
    const key = customStorageKey || storageKey;
    if (!key) return;

    try {
      localStorage.setItem(key, JSON.stringify(state));
      setIsDirty(false);
      setLastSaved(new Date());
      return true;
    } catch (error) {
      console.error('Manual save failed:', error);
      return false;
    }
  };

  /**
   * Clear saved data
   */
  const clearSaved = (customStorageKey?: string) => {
    const key = customStorageKey || storageKey;
    if (!key) return;

    try {
      localStorage.removeItem(key);
      setState(initialState);
      setIsDirty(false);
      setLastSaved(null);
    } catch (error) {
      console.error('Failed to clear saved data:', error);
    }
  };

  return {
    state,
    setState: updateState,
    isDirty,
    lastSaved,
    save,
    clearSaved
  };
}
