import { useState } from 'react'
import SliderSection from './SliderSection'
import { requests } from '../../utils/config'

const Trending = () => {
  const [timeWindow, setTimeWindow] = useState('week')

  const url =
    timeWindow === 'day' ? requests.fetchTrendingDay : requests.fetchTrendingWeek

  const toggleControl = (
    <div className="switchTabs">
      <button
        type="button"
        className={timeWindow === 'day' ? 'switchTab active' : 'switchTab'}
        onClick={() => setTimeWindow('day')}
      >
        Day
      </button>
      <button
        type="button"
        className={timeWindow === 'week' ? 'switchTab active' : 'switchTab'}
        onClick={() => setTimeWindow('week')}
      >
        Week
      </button>
    </div>
  )

  return <SliderSection title="Trending" url={url} headerRight={toggleControl} />
}

export default Trending
