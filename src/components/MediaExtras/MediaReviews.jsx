import { useState } from 'react'
import dayjs from 'dayjs'
import './MediaExtras.css'

const MediaReviews = ({ reviews = [] }) => {
  const [expanded, setExpanded] = useState({})
  const visibleReviews = (reviews || []).slice(0, 5)

  if (visibleReviews.length === 0) return null

  return (
    <div className="smallContainer extrasSection">
      <h3 className="mainTitle">Reviews ({reviews.length})</h3>
      <div className="reviewsList">
        {visibleReviews.map((review) => {
          const isOpen = !!expanded[review.id]
          const content = review.content || ''
          const isLong = content.length > 320
          const rating = review.author_details?.rating

          return (
            <div className="reviewCard" key={review.id}>
              <div className="reviewHeader">
                <div>
                  <strong>{review.author || review.author_details?.username || 'Anonymous'}</strong>
                  {review.created_at && (
                    <span className="reviewDate">
                      {dayjs(review.created_at).format('MMM DD, YYYY')}
                    </span>
                  )}
                </div>
                {rating ? <span className="reviewRating">★ {rating}/10</span> : null}
              </div>
              <p className="reviewText">
                {isOpen || !isLong ? content : `${content.slice(0, 320)}...`}
              </p>
              {isLong && (
                <button
                  type="button"
                  className="readMoreBtn"
                  onClick={() =>
                    setExpanded((prev) => ({ ...prev, [review.id]: !prev[review.id] }))
                  }
                >
                  {isOpen ? 'Show less' : 'Read full review'}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default MediaReviews
