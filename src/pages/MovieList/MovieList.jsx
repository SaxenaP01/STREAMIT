import { requests } from '../../utils/config'
import PagedMediaList from '../../components/MediaList/PagedMediaList'

const MovieList = () => {
  return (
    <PagedMediaList
      title="All Movies"
      requestUrl={requests.fetchMovieDiscover}
      genreUrl={requests.fetchMovieGenres}
      mediaType="movie"
    />
  )
}

export default MovieList
