/**
 * components/reviews/ReviewForm.tsx
 * Validated form to submit a review for a given hotel.
 * Uses zod + react-hook-form; marks "Verified stay" if any booking exists for the hotel.
 */

import React, { useMemo, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useReviewStore } from '../../store/reviewStore'
import { useBookingStore } from '../../store/bookingStore'
import RatingStars from '../RatingStars'
import { useAuthStore } from '../../store/authStore'

interface Props {
  /** Target hotel id for the review. */
  hotelId: string
}

/** Validation schema for review submission. */
const ReviewSchema = z.object({
  name: z.string().trim().min(1, 'Please enter your name').max(60, 'Name is too long'),
  rating: z.coerce
    .number()
    .int()
    .min(1, 'Select rating')
    .max(5, 'Max 5')
    .transform(val => Number(val)), // Ensure it's a number
  title: z.string().trim().min(3, 'Title is too short').max(100, 'Title is too long'),
  comment: z.string().trim().min(10, 'Please write at least 10 characters').max(1200, 'Comment is too long'),
})

type ReviewFormValues = z.infer<typeof ReviewSchema>

/** ReviewForm renders the submission UI and stores the review on submit. */
export default function ReviewForm({ hotelId }: Props) {
  const currentUser = useAuthStore((s) => s.currentUser)
  const currentUserName = useAuthStore(
    (s) =>
      s.currentUser?.name ??
      (s as any).user?.name ??
      (s as any).user?.displayName ??
      (s as any).profile?.name ??
      ''
  )
  const addReview = useReviewStore((s) => s.addReview)
  const getReviewsByHotel = useReviewStore((s) => s.getReviewsByHotel)
  const bookings = useBookingStore((s) => s.bookings)
  const hasReviewed = useReviewStore((s) => 
    currentUserName ? s.hasUserReviewedHotel(hotelId, currentUserName) : false
  )

  // Demo heuristic: any booking for this hotel marks the next review as verified
  const isVerifiedEligible = useMemo(
    () => bookings.some((b) => b.hotelId === hotelId),
    [bookings, hotelId]
  )

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(ReviewSchema),
    defaultValues: {
      name: currentUserName || '',
      rating: 5,
      title: '',
      comment: '',
    },
  })

  const liveRating = watch('rating', 5)

  // Keep form name in sync with auth changes and lock when logged in
  useEffect(() => {
    if (currentUserName) setValue('name', currentUserName)
  }, [currentUserName, setValue])

  /** Handle valid submission: create a review and reset form. */
  async function onSubmit(values: ReviewFormValues) {
    try {
      // Ensure all required fields are present and valid
      if (!values.rating || !values.title || !values.comment || !currentUserName) {
        throw new Error('Please fill in all required fields');
      }

      const result = await addReview({
        hotelId,
        rating: Number(values.rating), // Ensure rating is a number
        title: values.title.trim(),
        comment: values.comment.trim(),
        author: currentUserName, // Use currentUserName instead of form value
        verified: isVerifiedEligible,
      });

      if (result.ok) {
        reset({ name: currentUserName, rating: 5, title: '', comment: '' });
        // Refresh reviews after successful submission
        await getReviewsByHotel(hotelId);
      } else {
        alert(result.error || 'Failed to submit review. Please try again.');
      }
    } catch (error: any) {
      alert(error.message || 'Failed to submit review. Please try again.');
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="font-medium text-slate-900">
        {hasReviewed ? 'Your Review' : 'Write a review'}
      </h3>
      
      {!hasReviewed && (
        <p className="text-xs text-slate-600 mt-1">
          {isVerifiedEligible ? (
            <span className="text-green-700">You have a booking for this hotel. Your review will be marked as Verified stay.</span>
          ) : (
            'Tip: Booked guests get a Verified stay badge.'
          )}
        </p>
      )}

      {currentUser ? hasReviewed ? (
        <div className="mt-3 rounded-md border border-green-300 bg-green-50 p-4 text-center">
          <h4 className="font-medium text-green-800 mb-1">Thank you for your review!</h4>
          <p className="text-sm text-green-700">
            We appreciate you taking the time to share your experience at this hotel.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-3 space-y-3">
          {/* Name */}
          <div>
            <label className="block text-sm text-slate-700 mb-1">Your name</label>
            <input
              type="text"
              {...register('name')}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-500"
              placeholder="Jane Doe"
              aria-invalid={!!errors.name}
              disabled={!!currentUserName}
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
          </div>

        {/* Rating */}
        <div>
          <label className="block text-sm text-slate-700 mb-1">Rating</label>
          <div className="flex items-center gap-3">
            <select
              {...register('rating', { valueAsNumber: true })}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-invalid={!!errors.rating}
            >
              <option value={5}>5</option>
              <option value={4}>4</option>
              <option value={3}>3</option>
              <option value={2}>2</option>
              <option value={1}>1</option>
            </select>
            <RatingStars rating={Number(liveRating) || 0} />
          </div>
          {errors.rating && <p className="text-xs text-red-600 mt-1">{errors.rating.message}</p>}
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm text-slate-700 mb-1">Title</label>
          <input
            type="text"
            {...register('title')}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Wonderful stay!"
            aria-invalid={!!errors.title}
          />
          {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title.message}</p>}
        </div>

        {/* Comment */}
        <div>
          <label className="block text-sm text-slate-700 mb-1">Comment</label>
          <textarea
            rows={4}
            {...register('comment')}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Share details about your experience..."
            aria-invalid={!!errors.comment}
          />
          {errors.comment && <p className="text-xs text-red-600 mt-1">{errors.comment.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          Submit review
        </button>
        </form>
      ) : (
        <div className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <p className="mb-2">Please sign in to write a review.</p>
          <a
            href="#/login"
            className="inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700"
          >
            Sign in
          </a>
        </div>
      )}
    </div>
  )
}