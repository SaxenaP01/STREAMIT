import SliderSection from './SliderSection'
import { requests } from '../../utils/config'

const UpcomingMovies = () => {
  return <SliderSection title='Upcoming Movies' url={requests.fetchUpcomingMovies} />
}

export default UpcomingMovies
