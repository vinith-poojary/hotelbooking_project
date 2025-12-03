import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useBookingStore } from '../store/bookingStore';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Trash2, Calendar, Users, MapPin, AlertTriangle, Eye } from 'lucide-react';

function formatINR(n: number) {
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);
  } catch {
    return `₹ ${n.toLocaleString('en-IN')}`;
  }
}

export default function MyBookings() {
  const navigate = useNavigate();
  const currentUser = useAuthStore(s => s.currentUser);
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingBookingId, setRemovingBookingId] = useState<string | null>(null);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    async function fetchBookings() {
      if (currentUser?.id) {
        setIsLoading(true);
        const userBookings = await useBookingStore.getState().getUserBookings(currentUser.id);
        // Hide cancelled/refunded bookings from the list
        const visible = (userBookings || []).filter(b => b.status !== 'cancelled' && b.status !== 'refunded');
        setBookings(visible);
        setIsLoading(false);
      }
    }
    fetchBookings();
  }, [currentUser]);

  const handleRemoveBooking = async (bookingId: string) => {
    if (!currentUser) return;

    if (!window.confirm('Are you sure you want to remove this booking? This action cannot be undone.')) {
      return;
    }

    setRemovingBookingId(bookingId);
    try {
      // Mark booking as cancelled on the server, then refresh list
      await useBookingStore.getState().updateBookingStatus(bookingId, 'cancelled');
      const updated = await useBookingStore.getState().getUserBookings(currentUser.id);
      const visible = (updated || []).filter(b => b.status !== 'cancelled' && b.status !== 'refunded');
      setBookings(visible);
    } catch (error) {
      console.error('Failed to remove booking:', error);
    } finally {
      setRemovingBookingId(null);
    }
  };

  const handleDeleteAccount = async () => {
    if (!currentUser) return;

    const confirmMessage = `This will permanently delete your account (${currentUser.email}) and ALL of your ${bookings.length} booking${bookings.length !== 1 ? 's' : ''}. This action cannot be undone.`;

    if (!window.confirm(confirmMessage)) return;

    const finalWarning = `FINAL WARNING: This will permanently delete:\n• Your account (${currentUser.email})\n• All ${bookings.length} booking${bookings.length !== 1 ? 's' : ''}\n• Your saved hotels and preferences\n\nThis cannot be recovered. Are you absolutely sure?`;

    if (!window.confirm(finalWarning)) return;

    setDeletingAccount(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // simulate delay
      const result = await useAuthStore.getState().deleteAccount();
      if (result.ok) {
        alert('Your account and all associated data have been permanently deleted.');
        navigate('/');
      } else {
        alert(result.error || 'Failed to delete account. Please try again.');
      }
    } catch (error) {
      console.error('Account deletion failed:', error);
      alert('An error occurred while deleting your account. Please try again.');
    } finally {
      setDeletingAccount(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-64 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-96 mb-8"></div>
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle>My Bookings</CardTitle>
              <CardDescription>Access your booking history and manage reservations</CardDescription>
            </CardHeader>
            <CardContent className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <Calendar className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Sign in Required</h3>
              <p className="text-gray-600 mb-6">You need to be logged in to view your bookings.</p>
              <Link to="/login">
                <Button className="bg-blue-600 hover:bg-blue-700">Go to Login</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-gray-600 mt-2">Manage your hotel reservations and booking history</p>
        </div>

        {bookings.length === 0 ? (
          <Card className="mb-12">
            <CardContent className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-50 rounded-full flex items-center justify-center">
                <Calendar className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Bookings Yet</h3>
              <p className="text-gray-600 mb-6">Start planning your next trip and make your first booking!</p>
              <Link to="/hotels">
                <Button className="bg-blue-600 hover:bg-blue-700">Browse Hotels</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 mb-12">
            {bookings.map(booking => (
              <Card key={booking.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <MapPin className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 text-lg">
                            {booking.hotelName}
                          </h3>
                          <p className="text-gray-600 mt-1">{booking.roomTypeName}</p>
                          <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>{booking.checkIn} → {booking.checkOut}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              <span>
                                {booking.guests.adults} adult{booking.guests.adults !== 1 ? 's' : ''}
                                {booking.guests.children > 0 &&
                                  `, ${booking.guests.children} child${booking.guests.children !== 1 ? 'ren' : ''}`
                                }
                              </span>
                            </div>
                            <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                              booking.status === 'paid' 
                                ? 'bg-green-100 text-green-800'
                                : booking.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row lg:flex-col gap-2 lg:items-end">
                      <div className="text-right mb-2">
                        <p className="text-2xl font-bold text-gray-900">
                          {formatINR(booking.totalPriceINR)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Link to={`/confirmation/${booking.id}`}>
                          <Button variant="outline" className="bg-transparent">
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          className="bg-transparent text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                          onClick={() => handleRemoveBooking(booking.id)}
                          disabled={removingBookingId === booking.id}
                        >
                          {removingBookingId === booking.id ? (
                            <>
                              <div className="h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin mr-2" />
                              Removing...
                            </>
                          ) : (
                            <>
                              <Trash2 className="h-4 w-4 mr-2" />
                              Remove
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-5 w-5" />
              Danger Zone
            </CardTitle>
            <CardDescription className="text-red-600">
              Permanent account deletion - cannot be undone
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <p className="text-red-700 text-sm">
                Deleting your account will permanently remove:
              </p>
              <ul className="text-red-600 text-sm list-disc list-inside space-y-1">
                <li>Your profile and personal information</li>
                <li>All {bookings.length} booking{bookings.length !== 1 ? 's' : ''}</li>
                <li>Your saved hotels and preferences</li>
                <li>All booking history and payment records</li>
              </ul>
              <Button
                variant="outline"
                className="bg-transparent border-red-300 text-red-700 hover:bg-red-100 hover:text-red-800 mt-4"
                onClick={handleDeleteAccount}
                disabled={deletingAccount}
              >
                {deletingAccount ? (
                  <>
                    <div className="h-4 w-4 border-2 border-red-700 border-t-transparent rounded-full animate-spin mr-2" />
                    Deleting Account...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete My Account
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
