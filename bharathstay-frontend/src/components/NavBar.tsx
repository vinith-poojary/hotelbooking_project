/**
 * components/NavBar.tsx
 * Main navigation bar with links and auth status.
 */

import { Link } from 'react-router';
import { useAuthStore } from '../store/authStore';
import { Button } from './ui/button';

/** Navigation bar component */
export default function NavBar() {
  const { currentUser, logout } = useAuthStore();
  const isAdmin = !!(currentUser && (currentUser.isAdmin || currentUser.role === 'admin'));

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and main links */}
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-xl font-bold text-blue-600">IndiStay</span>
            </Link>
            <div className="hidden md:flex space-x-6">
              <Link
                to="/"
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Home
              </Link>
              <Link
                to="/hotels"
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Hotels
              </Link>
              <Link
                to="/saved"
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Saved
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Admin
                </Link>
              )}
              {currentUser && (
                <Link
                  to="/bookings"
                  className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  My Bookings
                </Link>
              )}
            </div>
          </div>

          {/* Auth section */}
          <div className="flex items-center space-x-4">
            {/* Auth links */}
            {currentUser ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-700">Hello, {currentUser.name}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={logout}
                  className="bg-transparent border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex space-x-2">
                <Link to="/login">
                  <Button variant="outline" size="sm" className="bg-transparent border-gray-300 text-gray-700 hover:bg-gray-50">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
