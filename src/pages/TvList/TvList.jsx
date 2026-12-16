import { requests } from '../../utils/config'
import PagedMediaList from '../../components/MediaList/PagedMediaList'

const TvList = () => {
  return (
    <PagedMediaList
      title="All Tv"
      requestUrl={requests.fetchTv}
      genreUrl={requests.fetchTvGenres}
      mediaType="tv"
    />
  )
}

export default TvList
