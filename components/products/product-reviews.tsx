"use client"

import { useState, useEffect, useCallback } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { formatNumber, formatDate } from "@/lib/utils"
import { csrfHeaders, fetchCsrfToken } from "@/lib/csrf-client"

interface Review {
  id: string
  rating: number
  comment: string | null
  createdAt: string
  user: {
    id: string
    name: string | null
    image: string | null
  }
}

interface ReviewData {
  reviews: Review[]
  averageRating: number
  totalReviews: number
  ratingDistribution: {
    1: number
    2: number
    3: number
    4: number
    5: number
  }
}

interface ProductReviewsProps {
  productId: string
}

export function ProductReviews({ productId }: ProductReviewsProps) {
  const { data: session } = useSession()
  const [reviewData, setReviewData] = useState<ReviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showReviewForm, setShowReviewForm] = useState(false)

  // Form state
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState("")
  const [hoverRating, setHoverRating] = useState(0)

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/products/${productId}/reviews`)
      if (!response.ok) {
        throw new Error('Failed to fetch reviews')
      }
      const data = await response.json()
      setReviewData(data.data)
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error fetching reviews:', error)
      }
      toast.error('Couldn’t load reviews. Refresh the page to try again.')
    } finally {
      setLoading(false)
    }
  }, [productId])

  useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!session?.user) {
      toast.error('Please sign in to submit a review')
      return
    }

    if (rating < 1 || rating > 5) {
      toast.error('Please select a rating')
      return
    }

    setSubmitting(true)

    try {
      // The reviews route validates the CSRF double-submit token (403 without it).
      const csrfToken = await fetchCsrfToken()
      const response = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: csrfHeaders(csrfToken, { 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          rating,
          comment: comment.trim() || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to submit review')
      }

      toast.success('Thanks, your review is up')
      setShowReviewForm(false)
      setRating(5)
      setComment("")
      fetchReviews() // Refresh reviews
    } catch (error: unknown) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error submitting review:', error)
      }
      const message = error instanceof Error ? error.message : 'Failed to submit review'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  const heading = (
    <h2 id="reviews-heading">Reviews</h2>
  )

  if (loading) {
    return (
      <>
        {heading}
        <p className="mt-4 text-muted-foreground" role="status">
          Loading reviews…
        </p>
      </>
    )
  }

  if (!reviewData) {
    return (
      <>
        {heading}
        <p className="mt-4 text-lg text-muted-foreground">The reviews did not load.</p>
        <Button variant="outline" className="mt-5" onClick={fetchReviews}>
          Try again
        </Button>
      </>
    )
  }

  const { reviews, averageRating, totalReviews, ratingDistribution } = reviewData

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
      <div>
        {heading}
        {totalReviews > 0 ? (
          <>
            <p className="mt-4 text-lg">
              <span data-voice="display" className="font-display text-5xl leading-none">{formatNumber(averageRating, 1)}</span>{" "}
              out of 5 from {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
            </p>
            <dl className="mt-5 max-w-sm space-y-1.5">
              {([5, 4, 3, 2, 1] as const).map((stars) => (
                <div key={stars} className="grid grid-cols-[4.5rem_1fr_2rem] items-center gap-3">
                  <dt>{stars === 1 ? "1 star" : `${stars} stars`}</dt>
                  <dd className="contents">
                    <span className="progress-bar">
                      <span
                        className="progress-bar-fill block"
                        style={{ transform: `scaleX(${ratingDistribution[stars] / totalReviews})` }}
                      />
                    </span>
                    <span className="text-right font-bold tabular-nums">{ratingDistribution[stars]}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p className="mt-4 text-lg text-muted-foreground">
            Nobody has reviewed this yet. If you have used it, yours would be the first.
          </p>
        )}

        {!session?.user ? (
          <p className="mt-6 text-lg">
            <Link href="/auth/signin" className="link font-bold">
              Sign in
            </Link>{" "}
            to write a review.
          </p>
        ) : !showReviewForm ? (
          <Button variant="outline" className="mt-6" onClick={() => setShowReviewForm(true)}>
            Write a review
          </Button>
        ) : null}
      </div>

      <div>
        {session?.user && showReviewForm && (
          <form onSubmit={handleSubmitReview} className="mb-10 rounded-md border-2 border-foreground p-5 sm:p-7">
            <h3>Your review</h3>

            <p id="review-rating-label" className="mt-5 font-bold">
              Rating
            </p>
            <div className="mt-1 flex" role="group" aria-labelledby="review-rating-label">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                  aria-pressed={star <= rating}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="inline-flex size-11 items-center justify-center"
                >
                  <Star
                    aria-hidden="true"
                    className={
                      star <= (hoverRating || rating)
                        ? 'size-8 fill-sulphur text-foreground'
                        : 'size-8 text-input'
                    }
                  />
                </button>
              ))}
            </div>

            <label className="mb-2 mt-5 block font-bold" htmlFor="product-comment">
              What should others know? You can leave this blank.
            </label>
            <Textarea
              name="comment"
              autoComplete="off"
              id="product-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              maxLength={1000}
            />
            {comment.length > 0 && (
              <p className="meta mt-1!">{comment.length} of 1000 characters</p>
            )}

            <div className="mt-5 flex gap-3">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Posting…' : 'Post review'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowReviewForm(false)
                  setRating(5)
                  setComment("")
                }}
                disabled={submitting}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {reviews.length > 0 && (
          <ul className="divide-y-2 divide-border">
            {reviews.map((review) => (
              <li key={review.id} className="py-6 wrap-break-word first:pt-0">
                <p className="font-bold">
                  {review.user.name || 'A customer'}, {review.rating} out of 5
                </p>
                {review.comment && (
                  <p className="mt-2! whitespace-pre-wrap text-lg">{review.comment}</p>
                )}
                <p className="meta mt-2!">{formatDate(review.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
