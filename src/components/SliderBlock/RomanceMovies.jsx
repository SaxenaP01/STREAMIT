import SliderSection from './SliderSection'
import { requests } from '../../utils/config'

const RomanceMovies = () => {
  return <SliderSection title='Romance Movies' url={requests.fetchRomanceMovies} />
}

export default RomanceMovies
