import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import './MovieCast.css'
import { CastShimmer } from '../../Shimmer/Shimmer'

const MovieCast = ({ castDetails, isLoading = false }) => {
  const ImgbaseUrl = useSelector((store) => store.home.url)
  const navigate = useNavigate()
  const castList = castDetails?.cast || []

  if (!isLoading && castList.length === 0) {
    return null
  }

  return (
    <div className='smallContainer'>
      <h3 className='mainTitle'>Top Cast</h3>
      <div className="castWrap">
        {!isLoading ? (
          castList.map((castinfo, idx) => (
            <div
              className='castCard clickableCastCard'
              key={castinfo?.id ?? idx}
              onClick={() => {
                if (castinfo?.id) {
                  navigate(`/person/${castinfo.id}`)
                  window.scroll(0, 0)
                }
              }}
            >
              {castinfo?.profile_path ? (
                <img src={ImgbaseUrl + castinfo?.profile_path} alt={castinfo?.name || 'Cast'} />
              ) : (
                <div className="dummyImg"> No Image</div>
              )}
              <h3>{castinfo?.name || castinfo?.original_name}</h3>
              <p>{castinfo?.character}</p>
            </div>
          ))
        ) : (
          <CastShimmer />
        )}
      </div>
    </div>
  )
}

export default MovieCast