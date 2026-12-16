import { useState, useEffect } from 'react'
import { requests } from '../../utils/config'
import axios from 'axios'
import { useSelector } from 'react-redux/es/hooks/useSelector'
import './HeroBanner.css'
import { useNavigate } from 'react-router-dom'
import { FaPlay } from 'react-icons/fa'
import { HeroBannerShimmer } from '../../Shimmer/Shimmer'

const HeroBanner = ({ data }) => {
  const [bannerInfo, setBannerInfo] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const imgbaseUrl = useSelector((store) => store.home.url)
  const navigate = useNavigate()

  useEffect(() => {
    let isMounted = true
    setIsLoading(true)

    axios.get(requests.fetchTrending)
      .then((response) => {
        if (!isMounted) return
        const results = response?.data?.results || []
        const backInfo = results[Math.floor(Math.random() * results.length)] || null
        setBannerInfo(backInfo)
      })
      .catch((err) => {
        console.log(err)
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [data])

  const bannerImage = imgbaseUrl && bannerInfo?.backdrop_path ? imgbaseUrl + bannerInfo.backdrop_path : ''

  if (isLoading || !bannerInfo) {
    return <HeroBannerShimmer />
  }

  return (
    <div className='hero-banner'>
      <div className="backdrop-img">
        <span>
          {bannerImage ? <img src={bannerImage} alt={bannerInfo?.name || bannerInfo?.title || 'banner'} /> : null}
        </span>
      </div>
      <div className="opacity-layer"></div>
      <div className="mainContainer">
        <div className="banner-content ">
          <h1>{bannerInfo?.name || bannerInfo?.title}</h1>
          <p>{bannerInfo?.overview}</p>
          <button className='playBtn' onClick={() => { navigate(`/${bannerInfo?.media_type}/${bannerInfo?.id}`) }}> <FaPlay /> Play Now</button>
        </div>
      </div>
    </div>
  )
}

export default HeroBanner