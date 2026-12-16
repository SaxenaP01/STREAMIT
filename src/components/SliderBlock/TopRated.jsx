import SliderSection from './SliderSection'
import { requests } from '../../utils/config'

const TopRated = () => {
  return <SliderSection title='Top Rated Movies' url={requests.fetchTopRated} />
}

export default TopRated
