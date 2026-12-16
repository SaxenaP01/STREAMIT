import SliderSection from './SliderSection'
import { BASE_URL, API_KEY } from '../../utils/config'

const SimilarMovies = ({ id, params }) => {
  return (
    <SliderSection
      title='Similar Movies'
      url={`${BASE_URL}/${params}/${id}/similar?api_key=${API_KEY}`}
    />
  )
}

export default SimilarMovies
