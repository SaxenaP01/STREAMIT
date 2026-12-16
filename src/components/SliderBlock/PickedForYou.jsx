import { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import MainSlider from '../Slider/Slider'
import { fetchPersonalizedRecommendations } from '../../ml/recommender'

const PickedForYou = () => {
  const watchlist = useSelector((store) => store.home.watchlist)
  const recentlyViewed = useSelector((store) => store.home.recentlyViewed)

  const [recommendations, setRecommendations] = useState([])
  const [tasteProfile, setTasteProfile] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showProfile, setShowProfile] = useState(false)

  // Stable signature so slider only recomputes when the set of saved/viewed IDs changes
  const seedSignature = useMemo(() => {
    const w = watchlist.map((i) => `${i.media_type}:${i.id}`).join(',')
    const r = recentlyViewed.map((i) => `${i.media_type}:${i.id}`).join(',')
    return `${w}|${r}`
  }, [watchlist, recentlyViewed])

  useEffect(() => {
    if (watchlist.length === 0 && recentlyViewed.length === 0) {
      setRecommendations([])
      setTasteProfile(null)
      setIsLoading(false)
      return
    }

    let isMounted = true
    setIsLoading(true)

    fetchPersonalizedRecommendations({ watchlist, recentlyViewed })
      .then(({ recommendations: recs, tasteProfile: profile }) => {
        if (!isMounted) return
        setRecommendations(recs)
        setTasteProfile(profile)
      })
      .catch((err) => {
        console.log(err)
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedSignature])

  if (watchlist.length === 0 && recentlyViewed.length === 0) {
    return null
  }

  if (!isLoading && recommendations.length === 0) {
    return null
  }

  return (
    <div className="sliderContainer mainContainer">
      <div className="sliderHeaderRow">
        <div className="mlHeaderTitleWrap">
          <h3 className="sliderTitle">Picked For You</h3>
          <span className="mlPillBadge">AI Taste Match</span>
        </div>
        {tasteProfile && (
          <button
            type="button"
            className="sectionActionBtn"
            onClick={() => setShowProfile((prev) => !prev)}
          >
            {showProfile ? 'Hide Taste Profile' : 'Your Taste Profile'}
          </button>
        )}
      </div>

      {showProfile && tasteProfile && (
        <div className="tasteProfileCard">
          <div className="tasteProfileMeta">
            Trained in-browser on <strong>{tasteProfile.seedCount}</strong> viewed/saved{' '}
            {tasteProfile.seedCount === 1 ? 'title' : 'titles'} using TF-IDF &amp; genre cosine
            similarity.
          </div>
          {tasteProfile.topGenres.length > 0 && (
            <div className="tasteChipsRow">
              {tasteProfile.topGenres.map((genre) => (
                <span className="tasteChip" key={genre.id}>
                  {genre.name} <strong>{genre.pct}%</strong>
                </span>
              ))}
              {tasteProfile.topThemes.slice(0, 4).map((theme) => (
                <span className="tasteThemeChip" key={theme}>
                  #{theme}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <MainSlider data={recommendations} isLoading={isLoading} />
    </div>
  )
}

export default PickedForYou
