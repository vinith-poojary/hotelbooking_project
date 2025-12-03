/**
 * Payment.tsx
 * Payment page with secure payment form and complete validation
 * Includes full expiry date validation (month 01-12, year validation, current date checks)
 * Directly redirects to confirmation page after successful payment
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { CreditCard, Calendar, User, Shield } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useBookingStore } from '../store/bookingStore';
import { useAuthStore } from '../store/authStore';
import { formatINR } from '../utils/format';
import { ADD_ONS } from '../data/addOns';
import { findAddOn, lineUnits } from '../utils/addons';

interface PaymentFormData {
  cardNumber: string;
  cardName: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
}

// Helper to calculate nights between two dates
const calculateNights = (checkIn: string, checkOut: string): number => {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  const diffTime = outDate.getTime() - inDate.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export default function Payment() {
  const navigate = useNavigate();
  const currentOrder = useBookingStore(state => state.currentOrder);
  const addBooking = useBookingStore(state => state.addBooking);
  const setOrder = useBookingStore(state => state.setOrder);
  const currentUser = useAuthStore(state => state.currentUser);

  const [formData, setFormData] = useState<PaymentFormData>({
    cardNumber: '',
    cardName: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: ''
  });

  const [errors, setErrors] = useState<Partial<PaymentFormData>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  // Redirect if no order exists (do this in useEffect to avoid setState during render)
  useEffect(() => {
    if (!currentOrder) {
      navigate('/hotels');
    }
  }, [currentOrder, navigate]);

  if (!currentOrder) {
    return null;
  }

  const validateExpiry = (month: string, year: string): string | null => {
    if (!month || !year) return 'Expiry date is required';

    const monthNum = parseInt(month, 10);
    const yearNum = parseInt(year, 10);

    if (monthNum < 1 || monthNum > 12) {
      return 'Month must be between 01 and 12';
    }

    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;

    if (yearNum < currentYear || (yearNum === currentYear && monthNum < currentMonth)) {
      return 'Card has expired';
    }

    return null;
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<PaymentFormData> = {};

    if (!formData.cardNumber.replace(/\s/g, '').match(/^\d{12,19}$/)) {
      newErrors.cardNumber = 'Enter a valid card number (12-19 digits)';
    }
    if (!formData.cardName.trim() || formData.cardName.trim().length < 2) {
      newErrors.cardName = 'Enter cardholder name';
    }
    const expiryError = validateExpiry(formData.expiryMonth, formData.expiryYear);
    if (expiryError) {
      newErrors.expiryMonth = expiryError;
    }
    if (!formData.cvv.match(/^\d{3,4}$/)) {
      newErrors.cvv = 'Enter a valid CVV (3-4 digits)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsProcessing(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Prepare booking data in the format the backend expects
      const bookingData = {
        hotelId: currentOrder.hotelId,
        roomTypeId: currentOrder.roomTypeId,
        checkIn: currentOrder.checkIn,
        checkOut: currentOrder.checkOut,
        rooms: currentOrder.rooms,
        adults: currentOrder.guests?.adults ?? currentOrder.adults ?? 1,
        children: currentOrder.guests?.children ?? currentOrder.children ?? 0,
        // basePrice should be the hotel's per-night room price
        basePrice: currentOrder.basePrice ?? 0,
        // Expand addOns to computed units using billing model and current context
        addOns: (() => {
          const adults = currentOrder.guests?.adults ?? currentOrder.adults ?? 1;
          const children = currentOrder.guests?.children ?? currentOrder.children ?? 0;
          const ctx = {
            nights: calculateNights(currentOrder.checkIn, currentOrder.checkOut),
            rooms: currentOrder.rooms || 0,
            guests: (adults || 0) + (children || 0)
          };
          return (currentOrder.addOns || []).map((sel: any) => {
            const addOn = findAddOn(ADD_ONS as any, sel.id);
            if (!addOn) return sel;
            const units = Math.max(0, lineUnits(addOn.billing as any, ctx)) * Math.max(1, sel.unit || 1);
            return { id: sel.id, unit: units };
          });
        })(),
        notes: `Payment via Card ending in ${formData.cardNumber.slice(-4)}`,
        // Send breakdown for proper display
        subtotalINR: currentOrder.subtotalINR ?? 0,
        addOnsTotalINR: currentOrder.addOnsTotalINR ?? 0,
        gstINR: currentOrder.gstINR ?? 0,
        serviceFeeINR: currentOrder.serviceFeeINR ?? 0
      };

      const result = await addBooking(bookingData as any);
      
      if (!result.ok) {
        throw new Error(result.error || 'Failed to create booking');
      }

      const bookingId = result.booking?.id;
      if (!bookingId) {
        throw new Error('No booking ID returned');
      }

      setOrder(null);

      window.setTimeout(() => {
        navigate(`/confirmation/${bookingId}`);
      }, 100);
    } catch (error) {
      console.error('Payment failed:', error);
      setErrors({ cardNumber: 'Payment failed. Please try again.' });
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Handles input changes with formatting
   */
  const handleInputChange = (field: keyof PaymentFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  /**
   * Formats card number with spaces
   */
  const formatCardNumber = (value: string): string => {
    const cleaned = value.replace(/\s/g, '');
    const groups = cleaned.match(/.{1,4}/g);
    return groups ? groups.join(' ') : cleaned;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Complete Your Booking</h1>
          <p className="text-gray-600 mt-2">Secure payment with industry-standard encryption</p>
        </div>

        {/* Payment Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Details
            </CardTitle>
            <CardDescription>
              Enter your card information securely
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Card Number */}
              <div>
                <Label htmlFor="cardNumber">Card Number</Label>
                <Input
                  id="cardNumber"
                  type="text"
                  placeholder=""
                  value={formatCardNumber(formData.cardNumber)}
                  onChange={(e) => handleInputChange('cardNumber', e.target.value.replace(/\s/g, ''))}
                  className={errors.cardNumber ? 'border-red-500' : ''}
                  maxLength={19}
                />
                {errors.cardNumber && (
                  <p className="text-red-500 text-sm mt-1">{errors.cardNumber}</p>
                )}
              </div>

              {/* Cardholder Name */}
              <div>
                <Label htmlFor="cardName">Cardholder Name</Label>
                <Input
                  id="cardName"
                  type="text"
                  placeholder="John Doe"
                  value={formData.cardName}
                  onChange={(e) => handleInputChange('cardName', e.target.value)}
                  className={errors.cardName ? 'border-red-500' : ''}
                />
                {errors.cardName && (
                  <p className="text-red-500 text-sm mt-1">{errors.cardName}</p>
                )}
              </div>

              {/* Expiry and CVV */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="expiry">Expiry Date</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="text"
                      placeholder="MM"
                      value={formData.expiryMonth}
                      onChange={(e) => handleInputChange('expiryMonth', e.target.value.replace(/\D/g, '').slice(0, 2))}
                      className={errors.expiryMonth ? 'border-red-500' : ''}
                      maxLength={2}
                    />
                    <Input
                      type="text"
                      placeholder="YY"
                      value={formData.expiryYear}
                      onChange={(e) => handleInputChange('expiryYear', e.target.value.replace(/\D/g, '').slice(0, 2))}
                      className={errors.expiryMonth ? 'border-red-500' : ''}
                      maxLength={2}
                    />
                  </div>
                  {errors.expiryMonth && (
                    <p className="text-red-500 text-sm mt-1">{errors.expiryMonth}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="cvv">CVV</Label>
                  <Input
                    id="cvv"
                    type="text"
                    placeholder="123"
                    value={formData.cvv}
                    onChange={(e) => handleInputChange('cvv', e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className={errors.cvv ? 'border-red-500' : ''}
                    maxLength={4}
                  />
                  {errors.cvv && (
                    <p className="text-red-500 text-sm mt-1">{errors.cvv}</p>
                  )}
                </div>
              </div>

              {/* Security Notice */}
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Shield className="h-4 w-4 text-green-600" />
                Your payment details are secure and encrypted
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Processing Payment...
                  </>
                ) : (
                  `Pay ${formatINR(currentOrder.totalPriceINR??0)}`
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}