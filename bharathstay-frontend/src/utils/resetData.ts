/**
 * utils/resetData.ts
 * Utility to reset and clear existing data for clean user separation
 */

/**
 * Resets all stored data to ensure clean user separation
 */
export function resetAllData() {
  try {
    // Clear booking store
    sessionStorage.removeItem('indistay_store_v1');
    sessionStorage.removeItem('indistay_store_v2');
    
    // Clear auth store
    localStorage.removeItem('indistay_auth_v1');
    localStorage.removeItem('indistay_auth_v2');
    
    console.log('🧹 All data reset for clean user separation');
    return true;
  } catch (error) {
    console.error('Failed to reset data:', error);
    return false;
  }
}

/**
 * Checks if data needs migration from old version
 */
export function needsDataMigration(): boolean {
  const oldBookingData = sessionStorage.getItem('indistay_store_v1');
  const oldAuthData = localStorage.getItem('indistay_auth_v1');
  
  return !!(oldBookingData || oldAuthData);
}