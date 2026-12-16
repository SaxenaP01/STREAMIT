import SliderSection from './SliderSection'
import { requests } from '../../utils/config'

const NetflixOriginals = () => {
  return <SliderSection title='Netflix Originals' url={requests.fetchNetflixOriginals} />
}

export default NetflixOriginals
