import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { BsBookmark, BsBookmarkFill } from 'react-icons/bs'
import CircularProgress from '../../components/CircularProgress/CircularProgress'
import './DetailsBanner.css'
import Modal from '../Modal/Modal'
import { ReactComponent as PlayIcon } from '../../assets/icons/playicon.svg'
import dayjs from 'dayjs'
import { MovieDetailsShimmer } from '../../Shimmer/Shimmer'
import { toggleWatchlist } from '../../redux/homeSlice'
import { computeItemMatchForUser } from '../../ml/recommender'

const DetailsBanner = ({
  movieDetails,
  video = [],
  omdbRatings = null,
  mediaType = 'movie',
  isLoading = false,
  ambientColors = null,
}) => {
  const ImagebaseUrl = useSelector((store) => store.home.url)
  const watchlist = useSelector((store) => store.home.watchlist)
  const recentlyViewed = useSelector((store) => store.home.recentlyViewed)
  const dispatch = useDispatch()
  const [openModal, setOpenModal] = useState(false)

  const mlMatch = useMemo(() => {
    if (!movieDetails?.id) return null
    return computeItemMatchForUser(
      { ...movieDetails, media_type: mediaType },
      watchlist,
      recentlyViewed
    )
  }, [movieDetails, mediaType, watchlist, recentlyViewed])

  const ambientStyle = useMemo(() => {
    if (!ambientColors || ambientColors.length === 0) return undefined
    const primary = ambientColors[0]?.rgb
    const secondary = ambientColors[1]?.rgb || primary
    if (!primary) return undefined
    return {
      background: `radial-gradient(circle at 20% 28%, rgba(${primary[0]}, ${primary[1]}, ${primary[2]}, 0.32), transparent 55%), radial-gradient(circle at 80% 20%, rgba(${secondary[0]}, ${secondary[1]}, ${secondary[2]}, 0.2), transparent 50%)`,
    }
  }, [ambientColors])

  const isSaved =
    movieDetails?.id &&
    watchlist.some((item) => item.id === movieDetails.id && item.media_type === mediaType)

  const dateValue = movieDetails?.release_date || movieDetails?.first_air_date || movieDetails?.last_air_date
  const yearLabel = dateValue ? ` (${dayjs(dateValue).format('YYYY')})` : ''
  const hasPlayableVideo = (video || []).some((v) => v?.key)

  return (
    <div className='detailsBanner' style={ambientStyle}>
      <div className="backdrop-img">
        <span>
          {!isLoading && movieDetails?.backdrop_path && (
            <img src={ImagebaseUrl + movieDetails.backdrop_path} alt={movieDetails?.title || movieDetails?.name} />
          )}
        </span>
      </div>
      <div className="opacity-layer"></div>
      <div className="smallContainer">
        {!isLoading && movieDetails && movieDetails.length !== 0 ? (
          <div className="movieDetailsWrap">
            <div className="left-block">
              {movieDetails?.poster_path ? (
                <img
                  src={ImagebaseUrl + movieDetails.poster_path}
                  alt={movieDetails?.original_title || movieDetails?.name}
                />
              ) : (
                <div className='dummyImg'> No Image</div>
              )}
            </div>
            <div className="right-block">
              <h1 className="title">
                {(movieDetails?.title || movieDetails?.original_name || movieDetails?.name) + yearLabel}
              </h1>
              <h2 className="sub-title">{movieDetails?.tagline}</h2>
              <div className="genres">
                {mlMatch && (
                  <span className="detailsMatchBadge" title={mlMatch.mlReason}>
                    {mlMatch.mlMatchScore}% ML Match
                  </span>
                )}
                {movieDetails?.genres?.map((genre) => (
                  <span key={genre.id || genre.name}>{genre?.name}</span>
                ))}
              </div>

              {omdbRatings && omdbRatings.length > 0 && (
                <div className="omdbBadges">
                  {omdbRatings.map((rating) => (
                    <span className="omdbBadge" key={rating.Source}>
                      <strong>{rating.Source === 'Internet Movie Database' ? 'IMDb' : rating.Source}:</strong>{' '}
                      {rating.Value}
                    </span>
                  ))}
                </div>
              )}

              <div className="rating video-player">
                {movieDetails.vote_average ? <CircularProgress rating={movieDetails.vote_average} /> : null}

                {hasPlayableVideo && (
                  <div className='play-icon' onClick={() => setOpenModal(true)}>
                    <PlayIcon />
                    <h4>Watch Now</h4>
                  </div>
                )}

                <button
                  type="button"
                  className={isSaved ? 'detailsWatchlistBtn saved' : 'detailsWatchlistBtn'}
                  onClick={() =>
                    dispatch(toggleWatchlist({ ...movieDetails, media_type: mediaType }))
                  }
                >
                  {isSaved ? <BsBookmarkFill /> : <BsBookmark />}
                  <span>{isSaved ? 'In Watchlist' : 'Add to Watchlist'}</span>
                </button>

                {openModal && <Modal video={video} setOpenModal={setOpenModal} />}
              </div>

              <div className="overview">
                <h4 style={{ marginBottom: '10px', fontSize: '20px' }}>Overview</h4>
                <p>{movieDetails?.overview}</p>
              </div>

              <div className="infoList">
                {movieDetails?.status && (
                  <span>
                    Status: <span>{movieDetails.status}</span>
                  </span>
                )}
                {dateValue && (
                  <span>
                    Release Date: <span>{dayjs(dateValue).format('MMM DD, YYYY')}</span>
                  </span>
                )}
                {movieDetails?.runtime ? (
                  <span>
                    Runtime: <span>{`${Math.floor(movieDetails.runtime / 60)}h ${movieDetails.runtime % 60}min`}</span>
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <MovieDetailsShimmer />
        )}
      </div>
    </div>
  )
}

export default DetailsBanner
