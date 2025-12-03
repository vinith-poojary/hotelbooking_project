/**
 * components/ProtectedRoute.tsx
 * Protects child routes by requiring an authenticated user.
 * If not authenticated, redirects to /login and preserves the return path in location state.
 */

import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuthStore } from '../store/authStore';

interface Props {
  /** The protected content to render when authenticated. */
  children: ReactNode;
}

/** ProtectedRoute checks auth; unauthenticated users are redirected to /login. */
export default function ProtectedRoute({ children }: Props) {
  const user = useAuthStore((s) => s.currentUser);
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}
