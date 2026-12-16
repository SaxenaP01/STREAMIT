import { useEffect, useState } from 'react'
import MainSlider from '../Slider/Slider'
import axios from 'axios'

/**
 * Shared slider section that fetches a list of media items and renders
 * CardShimmer placeholders until the request completes.
 */
const SliderSection = ({ title, url, headerRight = null }) => {
  const [streamData, setStreamData] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    setIsLoading(true)
    setStreamData([])

    axios.get(url)
      .then((response) => {
        if (isMounted) {
          setStreamData(response?.data?.results || [])
        }
      })
      .catch((err) => {
        console.log(err)
        if (isMounted) {
          setStreamData([])
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [url])

  if (!isLoading && streamData.length === 0) {
    return null
  }

  return (
    <div className='sliderContainer mainContainer'>
      <div className='sliderHeaderRow'>
        <h3 className='sliderTitle'>{title}</h3>
        {headerRight}
      </div>
      <MainSlider data={streamData} isLoading={isLoading} />
    </div>
  )
}

export default SliderSection
