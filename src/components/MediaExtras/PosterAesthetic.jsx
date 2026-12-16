import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { getMediaUrl, requests } from '../../utils/config'
import {
  extractPosterAesthetic,
  findVisuallySimilarPosters,
} from '../../ml/posterAesthetic'
import './MediaExtras.css'

const PosterAesthetic = ({ movieDetails, mediaType = 'movie', onPaletteExtracted }) => {
  const navigate = useNavigate()
  const [aesthetic, setAesthetic] = useState(null)
  const [similarPosters, setSimilarPosters] = useState([])
  const [copiedHex, setCopiedHex] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  useEffect(() => {
    const posterPath = movieDetails?.poster_path
    if (!posterPath || !movieDetails?.id) {
      setAesthetic(null)
      setSimilarPosters([])
      onPaletteExtracted?.(null)
      return
    }

    let isMounted = true
    setIsAnalyzing(true)
    setSimilarPosters([])

    extractPosterAesthetic(posterPath)
      .then(async (extracted) => {
        if (!isMounted || !extracted) return
        setAesthetic(extracted)
        onPaletteExtracted?.(extracted.palette)

        const [simRes, recRes, trendRes] = await Promise.all([
          axios.get(getMediaUrl(mediaType, movieDetails.id, 'similar')).catch(() => null),
          axios.get(getMediaUrl(mediaType, movieDetails.id, 'recommendations')).catch(() => null),
          axios.get(requests.fetchTrending).catch(() => null),
        ])

        const pool = [
          ...(simRes?.data?.results || []).map((i) => ({ ...i, media_type: mediaType })),
          ...(recRes?.data?.results || []).map((i) => ({ ...i, media_type: mediaType })),
          ...(trendRes?.data?.results || []).filter((i) => i.media_type !== 'person'),
        ]

        const matches = await findVisuallySimilarPosters(movieDetails.id, extracted, pool)
        if (isMounted) {
          setSimilarPosters(matches)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsAnalyzing(false)
      })

    return () => {
      isMounted = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieDetails?.id, movieDetails?.poster_path, mediaType])

  if (!movieDetails?.poster_path || (!isAnalyzing && !aesthetic)) {
    return null
  }

  const copyHex = (hex) => {
    navigator.clipboard?.writeText(hex).catch(() => {})
    setCopiedHex(hex)
    setTimeout(() => setCopiedHex(''), 1400)
  }

  return (
    <div className="smallContainer extrasSection">
      <div className="extrasHeaderRow">
        <h3 className="mainTitle">Poster Aesthetic &amp; Color AI</h3>
        {aesthetic?.moodTags?.length > 0 && (
          <div className="aestheticMoodTags">
            {aesthetic.moodTags.map((tag) => (
              <span className="aestheticMoodTag" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {aesthetic && (
        <div className="aestheticCard">
          <div className="paletteSection">
            <span className="paletteHint">
              K-Means Dominant Palette (click swatch to copy hex):
            </span>
            <div className="paletteSwatches">
              {aesthetic.palette.map((swatch) => (
                <button
                  type="button"
                  key={swatch.hex}
                  className="paletteSwatchBtn"
                  onClick={() => copyHex(swatch.hex)}
                  title={`Click to copy ${swatch.hex}`}
                >
                  <span className="swatchCircle" style={{ backgroundColor: swatch.hex }} />
                  <span className="swatchHex">
                    {copiedHex === swatch.hex ? 'Copied!' : swatch.hex.toUpperCase()}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {similarPosters.length > 0 && (
            <div className="visualMatchBlock">
              <span className="paletteHint">Visually Similar Poster Aesthetics:</span>
              <div className="visualMatchGrid">
                {similarPosters.map((item) => {
                  const type = item.media_type || mediaType
                  return (
                    <div
                      key={`${type}-${item.id}`}
                      className="visualMatchCard"
                      onClick={() => {
                        navigate(`/${type}/${item.id}`)
                        window.scroll(0, 0)
                      }}
                    >
                      <div className="visualMatchImgWrap">
                        <img
                          src={`https://image.tmdb.org/t/p/w185${item.poster_path}`}
                          alt={item.title || item.name}
                        />
                        <span className="visualMatchPct">{item.colorMatchPct}% Color</span>
                      </div>
                      <div className="visualMatchTitle">{item.title || item.name}</div>
                      <div className="miniPaletteDots">
                        {item.posterPalette?.map((p) => (
                          <span
                            key={p.hex}
                            className="miniPaletteDot"
                            style={{ backgroundColor: p.hex }}
                          />
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default PosterAesthetic
