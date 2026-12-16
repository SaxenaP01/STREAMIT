import { useDispatch, useSelector } from 'react-redux'
import MainSlider from '../Slider/Slider'
import { clearRecentlyViewed } from '../../redux/homeSlice'

const RecentlyViewed = () => {
  const recentlyViewed = useSelector((store) => store.home.recentlyViewed)
  const dispatch = useDispatch()

  if (!recentlyViewed || recentlyViewed.length === 0) {
    return null
  }

  return (
    <div className='sliderContainer mainContainer'>
      <div className='sliderHeaderRow'>
        <h3 className='sliderTitle'>Recently Viewed</h3>
        <button
          type='button'
          className='sectionActionBtn'
          onClick={() => dispatch(clearRecentlyViewed())}
        >
          Clear
        </button>
      </div>
      <MainSlider data={recentlyViewed} />
    </div>
  )
}

export default RecentlyViewed
