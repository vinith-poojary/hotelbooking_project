/**
 * components/AdminRoute.tsx
 * Route guard that allows access only to admin users.
 * - Detects admin via multiple common shapes: `isAdmin`, `role === 'admin'`, or `roles` includes 'admin'.
 * - Shows a friendly 403 page with actions when access is denied.
 */

import React from 'react'
import { Link } from 'react-router'
import { useAuthStore } from '../store/authStore'

/** Returns true if the current user is an admin using common flags/roles. */
function useIsAdmin(): boolean {
  return useAuthStore((s) => {
    const role =
      (s as any).currentUser?.role ??
      (s as any).user?.role ??
      (s as any).profile?.role
    const roles =
      (s as any).currentUser?.roles ??
      (s as any).user?.roles ??
      (s as any).profile?.roles
    const flag =
      (s as any).currentUser?.isAdmin ??
      (s as any).user?.isAdmin ??
      (s as any).profile?.isAdmin
    return flag === true || role === 'admin' || (Array.isArray(roles) && roles.includes('admin'))
  })
}

/**
 * AdminRoute
 * Guards children to admin-only access. If not admin, renders a 403-like message.
 */
export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const isAdmin = useIsAdmin()

  if (!isAdmin) {
    return (
      <div className="min-h-[60vh] grid place-items-center px-4">
        <div className="max-w-lg w-full rounded-lg border border-slate-200 bg-white p-6 text-center">
          <h1 className="text-2xl font-semibold text-slate-900">Access denied</h1>
          <p className="mt-2 text-slate-700">
            You need admin privileges to access this section.
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Go Home
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Sign in
            </Link>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Tip: Ensure your account has role 'admin' or an isAdmin flag.
          </p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
