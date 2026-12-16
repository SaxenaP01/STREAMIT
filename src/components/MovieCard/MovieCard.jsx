import { useNavigate } from 'react-router-dom'
import CircularProgress from '../CircularProgress/CircularProgress'
import { useDispatch, useSelector } from 'react-redux'
import { BsBookmark, BsBookmarkFill } from 'react-icons/bs'
import { toggleWatchlist } from '../../redux/homeSlice'
import './MovieCard.css'
import dayjs from 'dayjs'
import Img from '../LazyLoadImage/Img'

const MovieCard = ({ ele }) => {
  const ImagebaseUrl = useSelector((store) => store.home.url)
  const watchlist = useSelector((store) => store.home.watchlist)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const isPerson = ele?.media_type === 'person'
  const imagePath = isPerson ? ele?.profile_path : ele?.poster_path
  if (!imagePath) return null

  const mediaType =
    ele?.media_type || (ele?.first_air_date || ele?.original_name ? 'tv' : 'movie')
  const isSaved =
    !isPerson &&
    watchlist.some((item) => item.id === ele?.id && item.media_type === mediaType)
  const dateValue = ele?.release_date || ele?.first_air_date

  return (
    <div
      className="movieCard"
      onClick={() => {
        if (isPerson) {
          navigate(`/person/${ele?.id}`)
        } else {
          navigate(`/${mediaType}/${ele?.id}`)
        }
        window.scroll(0, 0)
      }}
    >
      <div className="imageBlock">
        {typeof ele?.mlMatchScore === 'number' && (
          <span
            className="matchBadge"
            title={ele?.mlReason || `${ele.mlMatchScore}% ML taste match`}
          >
            {ele.mlMatchScore}% Match
          </span>
        )}
        <Img
          className="cardImg"
          src={ImagebaseUrl + imagePath}
          alt={ele?.title || ele?.name}
        />
        {!isPerson && (
          <button
            type="button"
            aria-label={isSaved ? 'Remove from watchlist' : 'Add to watchlist'}
            className={isSaved ? 'watchlistBtn saved' : 'watchlistBtn'}
            onClick={(e) => {
              e.stopPropagation()
              dispatch(toggleWatchlist({ ...ele, media_type: mediaType }))
            }}
          >
            {isSaved ? <BsBookmarkFill /> : <BsBookmark />}
          </button>
        )}
      </div>
      <div className="contentBlock">
        {!isPerson && ele?.vote_average ? (
          <CircularProgress rating={ele?.vote_average} />
        ) : null}
        <h3>{ele?.title || ele?.name}</h3>
        <span className="date">
          {isPerson
            ? ele?.known_for_department || 'Person'
            : dateValue
            ? dayjs(dateValue).format('MMM DD, YYYY')
            : ''}
        </span>
      </div>
    </div>
  )
}

export default MovieCard