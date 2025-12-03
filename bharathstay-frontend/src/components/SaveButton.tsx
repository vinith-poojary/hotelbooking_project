/**
 * components/SaveButton.tsx
 * Reusable Save button component with localStorage persistence and visual feedback.
 */

import { useState } from 'react';
import { Button } from './ui/button';
import { Check, Save } from 'lucide-react';

interface SaveButtonProps {
  /** Data to be saved */
  data: any;
  /** Storage key for localStorage */
  storageKey: string;
  /** Optional custom save handler */
  onSave?: (data: any) => void;
  /** Button label */
  label?: string;
  /** Button variant */
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'destructive';
  /** Additional CSS classes */
  className?: string;
}

/**
 * SaveButton Component
 * Provides save functionality with visual feedback and localStorage persistence
 */
export default function SaveButton({
  data,
  storageKey,
  onSave,
  label = 'Save',
  variant = 'default',
  className = ''
}: SaveButtonProps) {
  const [isSaved, setIsSaved] = useState(false);

  /**
   * Handle save action
   */
  const handleSave = () => {
    try {
      // Call custom save handler if provided
      if (onSave) {
        onSave(data);
      }
      
      // Save to localStorage
      localStorage.setItem(storageKey, JSON.stringify(data));
      
      // Show success state
      setIsSaved(true);
      
      // Reset success state after 2 seconds
      setTimeout(() => setIsSaved(false), 2000);
    } catch (error) {
      console.error('Failed to save data:', error);
    }
  };

  return (
    <Button
      variant={variant}
      onClick={handleSave}
      className={`flex items-center gap-2 transition-all ${className}`}
      aria-label={isSaved ? 'Changes saved successfully' : `Save ${label.toLowerCase()}`}
      disabled={isSaved}
    >
      {isSaved ? (
        <>
          <Check className="h-4 w-4" />
          <span>Saved!</span>
        </>
      ) : (
        <>
          <Save className="h-4 w-4" />
          <span>{label}</span>
        </>
      )}
    </Button>
  );
}
