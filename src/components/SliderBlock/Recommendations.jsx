import SliderSection from './SliderSection'
import { BASE_URL, API_KEY } from '../../utils/config'

const Recommendations = ({ id, params }) => {
  return (
    <SliderSection
      title='Recommendations'
      url={`${BASE_URL}/${params}/${id}/recommendations?api_key=${API_KEY}`}
    />
  )
}

export default Recommendations
