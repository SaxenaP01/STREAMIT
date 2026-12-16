import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Slider from 'react-slick'
import { fetchArchiveMovies } from '../../utils/archiveApi'
import FreeMovieCard from '../FreeMovies/FreeMovieCard'
import { CardShimmer } from '../../Shimmer/Shimmer'

const FreeMoviesSlider = () => {
  const [movies, setMovies] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    setIsLoading(true)

    fetchArchiveMovies({ page: 1, rows: 12 })
      .then(({ docs }) => {
        if (isMounted) setMovies(docs || [])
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
  }, [])

  if (!isLoading && movies.length === 0) {
    return null
  }

  const settings = {
    dots: false,
    infinite: movies.length > 6,
    speed: 500,
    slidesToShow: 6,
    slidesToScroll: 2,
    responsive: [
      { breakpoint: 1440, settings: { slidesToShow: 5 } },
      { breakpoint: 1024, settings: { slidesToShow: 4 } },
      { breakpoint: 768, settings: { slidesToShow: 3 } },
      { breakpoint: 576, settings: { slidesToShow: 2 } },
    ],
  }

  return (
    <div className="sliderContainer mainContainer">
      <div className="sliderHeaderRow">
        <h3 className="sliderTitle">Free to Watch (Public Domain)</h3>
        <Link to="/free-movies" className="sectionActionBtn">
          View All →
        </Link>
      </div>
      {isLoading ? (
        <CardShimmer />
      ) : (
        <Slider {...settings}>
          {movies.map((movie) => (
            <FreeMovieCard movie={movie} key={movie.identifier} />
          ))}
        </Slider>
      )}
    </div>
  )
}

export default FreeMoviesSlider
