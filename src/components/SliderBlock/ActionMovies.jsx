import SliderSection from './SliderSection'
import { requests } from '../../utils/config'

const ActionMovies = () => {
  return <SliderSection title='Action Movies' url={requests.fetchActionMovies} />
}

export default ActionMovies
