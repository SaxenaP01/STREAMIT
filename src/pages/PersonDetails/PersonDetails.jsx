import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import axios from 'axios'
import dayjs from 'dayjs'
import { getPersonUrl } from '../../utils/config'
import MainSlider from '../../components/Slider/Slider'
import { MovieDetailsShimmer } from '../../Shimmer/Shimmer'
import './PersonDetails.css'

const PersonDetails = () => {
  const { id } = useParams()
  const imgBaseUrl = useSelector((store) => store.home.url)
  const [person, setPerson] = useState(null)
  const [credits, setCredits] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showFullBio, setShowFullBio] = useState(false)

  useEffect(() => {
    let isMounted = true
    setIsLoading(true)
    setPerson(null)
    setCredits([])
    setShowFullBio(false)

    axios
      .get(getPersonUrl(id))
      .then((res) => {
        if (isMounted) setPerson(res.data)
      })
      .catch((err) => console.log(err))
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    axios
      .get(getPersonUrl(id, 'combined_credits'))
      .then((res) => {
        if (!isMounted) return
        const cast = res?.data?.cast || []
        const uniqueMap = new Map()
        cast.forEach((item) => {
          const key = `${item.media_type}-${item.id}`
          if (!uniqueMap.has(key) && item.poster_path) {
            uniqueMap.set(key, item)
          }
        })
        const sorted = Array.from(uniqueMap.values()).sort(
          (a, b) => (b.popularity || 0) - (a.popularity || 0)
        )
        setCredits(sorted.slice(0, 20))
      })
      .catch((err) => console.log(err))

    return () => {
      isMounted = false
    }
  }, [id])

  const bio = person?.biography || ''
  const isLongBio = bio.length > 500

  return (
    <div className="personDetailsPage">
      <div className="smallContainer">
        {isLoading || !person ? (
          <MovieDetailsShimmer />
        ) : (
          <div className="personProfileWrap">
            <div className="personPhoto">
              {person.profile_path && imgBaseUrl ? (
                <img src={imgBaseUrl + person.profile_path} alt={person.name} />
              ) : (
                <div className="dummyImg">No Photo</div>
              )}
            </div>
            <div className="personBioBlock">
              <h1>{person.name}</h1>
              <div className="personMetaList">
                {person.known_for_department && (
                  <span>
                    Known For: <strong>{person.known_for_department}</strong>
                  </span>
                )}
                {person.birthday && (
                  <span>
                    Born: <strong>{dayjs(person.birthday).format('MMM DD, YYYY')}</strong>
                  </span>
                )}
                {person.place_of_birth && (
                  <span>
                    Place of Birth: <strong>{person.place_of_birth}</strong>
                  </span>
                )}
              </div>
              {bio && (
                <div className="personBio">
                  <h4>Biography</h4>
                  <p>{showFullBio || !isLongBio ? bio : `${bio.slice(0, 500)}...`}</p>
                  {isLongBio && (
                    <button
                      type="button"
                      className="bioToggleBtn"
                      onClick={() => setShowFullBio((v) => !v)}
                    >
                      {showFullBio ? 'Show less' : 'Read full biography'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {credits.length > 0 && (
        <div className="sliderContainer mainContainer personCreditsSlider">
          <h3 className="sliderTitle">Known For</h3>
          <MainSlider data={credits} />
        </div>
      )}
    </div>
  )
}

export default PersonDetails
