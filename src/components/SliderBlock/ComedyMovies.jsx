import SliderSection from './SliderSection'
import { requests } from '../../utils/config'

const ComedyMovies = () => {
  return <SliderSection title='Comedy Movies' url={requests.fetchComedyMovies} />
}

export default ComedyMovies
