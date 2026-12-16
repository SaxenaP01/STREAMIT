import SliderSection from './SliderSection'
import { requests } from '../../utils/config'

const HorrorMovies = () => {
  return <SliderSection title='Horror Movies' url={requests.fetchHorrorMovies} />
}

export default HorrorMovies
