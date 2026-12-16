import { useNavigate } from 'react-router-dom'
import { FaPlay } from 'react-icons/fa'
import Img from '../LazyLoadImage/Img'
import { getArchiveThumb } from '../../utils/archiveApi'
import '../MovieCard/MovieCard.css'
import './FreeMovieCard.css'

const FreeMovieCard = ({ movie }) => {
  const navigate = useNavigate()
  if (!movie?.identifier) return null

  return (
    <div
      className="movieCard freeMovieCard"
      onClick={() => {
        navigate(`/free-movie/${movie.identifier}`)
        window.scroll(0, 0)
      }}
    >
      <div className="imageBlock">
        <Img
          className="cardImg"
          src={getArchiveThumb(movie.identifier)}
          alt={movie.title || movie.identifier}
        />
        <span className="freeBadge">FREE</span>
        <div className="freeHoverPlay">
          <FaPlay />
        </div>
      </div>
      <div className="contentBlock">
        <h3>{movie.title || movie.identifier}</h3>
        <span className="date">
          {movie.year ? `${movie.year} • Public Domain` : 'Public Domain'}
        </span>
      </div>
    </div>
  )
}

export default FreeMovieCard
