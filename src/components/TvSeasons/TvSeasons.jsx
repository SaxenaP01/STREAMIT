import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import axios from 'axios'
import dayjs from 'dayjs'
import { BASE_URL, API_KEY } from '../../utils/config'
import './TvSeasons.css'

const TvSeasons = ({ tvId, seasons = [] }) => {
  const imgBaseUrl = useSelector((store) => store.home.url)
  const validSeasons = (seasons || []).filter((s) => s.season_number >= 0)
  const defaultSeason =
    validSeasons.find((s) => s.season_number === 1)?.season_number ??
    validSeasons[0]?.season_number ??
    1

  const [selectedSeason, setSelectedSeason] = useState(defaultSeason)
  const [episodes, setEpisodes] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setSelectedSeason(defaultSeason)
  }, [tvId, defaultSeason])

  useEffect(() => {
    if (!tvId || validSeasons.length === 0) return
    let isMounted = true
    setIsLoading(true)

    axios
      .get(`${BASE_URL}/tv/${tvId}/season/${selectedSeason}?api_key=${API_KEY}`)
      .then((res) => {
        if (isMounted) setEpisodes(res?.data?.episodes || [])
      })
      .catch((err) => {
        console.log(err)
        if (isMounted) setEpisodes([])
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [tvId, selectedSeason, validSeasons.length])

  if (validSeasons.length === 0) return null

  return (
    <div className="smallContainer tvSeasonsSection">
      <h3 className="mainTitle">Seasons & Episodes</h3>
      <div className="seasonTabs">
        {validSeasons.map((season) => (
          <button
            key={season.id || season.season_number}
            type="button"
            className={
              selectedSeason === season.season_number ? 'seasonTab active' : 'seasonTab'
            }
            onClick={() => setSelectedSeason(season.season_number)}
          >
            {season.name || `Season ${season.season_number}`}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="episodesGrid">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div className="episodeCard shimmerEpisode" key={idx}>
              <div className="shimmer-card-effect"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="episodesGrid">
          {episodes.map((ep) => (
            <div className="episodeCard" key={ep.id || ep.episode_number}>
              <div className="episodeStill">
                {ep.still_path && imgBaseUrl ? (
                  <img src={imgBaseUrl + ep.still_path} alt={ep.name} />
                ) : (
                  <div className="episodePlaceholder">E{ep.episode_number}</div>
                )}
              </div>
              <div className="episodeInfo">
                <div className="episodeMeta">
                  <span>Episode {ep.episode_number}</span>
                  {ep.air_date && <span>{dayjs(ep.air_date).format('MMM DD, YYYY')}</span>}
                  {ep.runtime ? <span>{ep.runtime}m</span> : null}
                </div>
                <h4>{ep.name}</h4>
                {ep.overview && <p>{ep.overview}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TvSeasons
