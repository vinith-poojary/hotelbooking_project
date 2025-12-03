/**
 * components/SaveIndicator.tsx
 * Visual indicator for save status with auto-hide functionality
 */

import { useEffect, useState } from 'react';
import { Check, AlertCircle } from 'lucide-react';

interface SaveIndicatorProps {
  /** Whether content has unsaved changes */
  isDirty: boolean;
  /** Last save timestamp */
  lastSaved?: Date | null;
  /** Whether save is in progress */
  isSaving?: boolean;
  /** Error message if save failed */
  error?: string | null;
}

/**
 * SaveIndicator Component
 * Shows save status with appropriate icons and messages
 */
export default function SaveIndicator({
  isDirty,
  lastSaved,
  isSaving = false,
  error = null
}: SaveIndicatorProps) {
  const [showSaved, setShowSaved] = useState(false);

  // Show saved state temporarily when lastSaved changes
  useEffect(() => {
    if (lastSaved && !isDirty) {
      setShowSaved(true);
      const timer = setTimeout(() => setShowSaved(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [lastSaved, isDirty]);

  if (error) {
    return (
      <div className="flex items-center gap-2 text-red-600 text-sm">
        <AlertCircle className="h-4 w-4" />
        <span>Save failed</span>
      </div>
    );
  }

  if (isSaving) {
    return (
      <div className="flex items-center gap-2 text-blue-600 text-sm">
        <div className="h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <span>Saving...</span>
      </div>
    );
  }

  if (showSaved) {
    return (
      <div className="flex items-center gap-2 text-green-600 text-sm">
        <Check className="h-4 w-4" />
        <span>All changes saved</span>
      </div>
    );
  }

  if (isDirty) {
    return (
      <div className="flex items-center gap-2 text-amber-600 text-sm">
        <div className="h-2 w-2 bg-amber-600 rounded-full" />
        <span>Unsaved changes</span>
      </div>
    );
  }

  return null;
}
