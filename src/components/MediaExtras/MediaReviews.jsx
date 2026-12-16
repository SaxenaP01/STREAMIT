import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { summarizeReviewsSentiment } from '../../ml/sentiment'
import './MediaExtras.css'

const MediaReviews = ({ reviews = [] }) => {
  const [expanded, setExpanded] = useState({})
  const [selectedTheme, setSelectedTheme] = useState(null)

  const summary = useMemo(() => summarizeReviewsSentiment(reviews), [reviews])

  const visibleReviews = useMemo(() => {
    const base = summary.analyzed
    const filtered = selectedTheme
      ? base.filter((entry) => entry.sentiment.themes.includes(selectedTheme))
      : base
    return filtered.slice(0, 6)
  }, [summary, selectedTheme])

  if (!reviews || reviews.length === 0) return null

  const { percentages, verdict, themes } = summary

  return (
    <div className="smallContainer extrasSection">
      <div className="extrasHeaderRow">
        <h3 className="mainTitle">Reviews ({reviews.length})</h3>
        <span className={`sentimentVerdictBadge sentiment-${verdict.toLowerCase().replace(/\s+/g, '-')}`}>
          AI Sentiment: {verdict}
        </span>
      </div>

      <div className="sentimentSummaryCard">
        <div className="sentimentStatsRow">
          <span className="sentStat pos">Positive {percentages.Positive}%</span>
          <span className="sentStat mix">Mixed {percentages.Mixed}%</span>
          <span className="sentStat neg">Negative {percentages.Negative}%</span>
        </div>
        <div className="sentimentProgressBar" aria-label="Audience sentiment breakdown">
          {percentages.Positive > 0 && (
            <div className="sentimentBarSeg pos" style={{ width: `${percentages.Positive}%` }} />
          )}
          {percentages.Mixed > 0 && (
            <div className="sentimentBarSeg mix" style={{ width: `${percentages.Mixed}%` }} />
          )}
          {percentages.Negative > 0 && (
            <div className="sentimentBarSeg neg" style={{ width: `${percentages.Negative}%` }} />
          )}
        </div>

        {themes.length > 0 && (
          <div className="sentimentThemesRow">
            <span className="sentimentThemesLabel">Top Themes:</span>
            {themes.map((theme) => (
              <button
                type="button"
                key={theme.key}
                className={`themeChip polarity-${theme.polarity} ${
                  selectedTheme === theme.key ? 'active' : ''
                }`}
                onClick={() =>
                  setSelectedTheme((prev) => (prev === theme.key ? null : theme.key))
                }
              >
                {theme.label} ({theme.count})
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="reviewsList">
        {visibleReviews.map(({ review, sentiment }) => {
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
                <div className="reviewBadgesGroup">
                  <span className={`reviewSentimentPill ${sentiment.label.toLowerCase()}`}>
                    {sentiment.label} • {sentiment.confidence}%
                  </span>
                  {rating ? <span className="reviewRating">★ {rating}/10</span> : null}
                </div>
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
