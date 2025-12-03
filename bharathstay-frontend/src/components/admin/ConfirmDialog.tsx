/** 
 * components/admin/ConfirmDialog.tsx
 * Simple confirmation dialog using Radix AlertDialog.
 * - Reusable across admin actions (status changes, deletions, etc.).
 */

import * as React from 'react'
import * as AlertDialog from '@radix-ui/react-alert-dialog'

/** Props for ConfirmDialog. */
export interface ConfirmDialogProps {
  /** Dialog title (short). */
  title: string
  /** Explanation text. */
  description?: string
  /** Open state (controlled). */
  open: boolean
  /** Toggle open state. */
  onOpenChange: (open: boolean) => void
  /** Confirm callback. */
  onConfirm: () => void
  /** Confirm button label. */
  confirmText?: string
  /** Cancel button label. */
  cancelText?: string
}

/**
 * ConfirmDialog
 * Renders a standardized confirmation dialog for destructive or important actions.
 */
export default function ConfirmDialog({
  title,
  description,
  open,
  onOpenChange,
  onConfirm,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 bg-black/40" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-slate-200 bg-white p-6 shadow-xl">
          <AlertDialog.Title className="text-lg font-semibold text-slate-900">
            {title}
          </AlertDialog.Title>
          {description ? (
            <AlertDialog.Description className="mt-2 text-sm text-slate-700">
              {description}
            </AlertDialog.Description>
          ) : null}
          <div className="mt-6 flex justify-end gap-3">
            <AlertDialog.Cancel asChild>
              <button
                type="button"
                className="inline-flex items-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                {cancelText}
              </button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <button
                type="button"
                className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                onClick={onConfirm}
              >
                {confirmText}
              </button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
