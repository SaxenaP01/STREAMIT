import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ReactPlayer from 'react-player'
import { fetchArchiveMovieDetails, fetchArchiveMovies, getArchiveThumb } from '../../utils/archiveApi'
import FreeMovieCard from '../../components/FreeMovies/FreeMovieCard'
import { ListShimmer } from '../../Shimmer/Shimmer'
import './FreeMovieDetails.css'

const FreeMovieDetails = () => {
  const { identifier } = useParams()
  const navigate = useNavigate()
  const [details, setDetails] = useState(null)
  const [related, setRelated] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [useEmbed, setUseEmbed] = useState(false)

  useEffect(() => {
    let isMounted = true
    setIsLoading(true)
    setUseEmbed(false)
    setDetails(null)

    fetchArchiveMovieDetails(identifier)
      .then((res) => {
        if (isMounted) setDetails(res)
      })
      .catch((err) => {
        console.log(err)
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    fetchArchiveMovies({ page: 1, rows: 6 })
      .then(({ docs }) => {
        if (isMounted) {
          setRelated(docs.filter((d) => d.identifier !== identifier).slice(0, 6))
        }
      })
      .catch((err) => console.log(err))

    return () => {
      isMounted = false
    }
  }, [identifier])

  const meta = details?.metadata || {}
  const title = Array.isArray(meta.title) ? meta.title[0] : meta.title || identifier
  const description = Array.isArray(meta.description) ? meta.description[0] : meta.description || ''
  const year = Array.isArray(meta.year) ? meta.year[0] : meta.year || meta.date || ''

  return (
    <div className="mainContainer withSpace freeMovieDetailsPage">
      <button className="backLinkBtn" onClick={() => navigate('/free-movies')}>
        ← Back to Free Movies
      </button>

      {isLoading ? (
        <div className="freePlayerShimmer">
          <div className="shimmer-card-effect"></div>
        </div>
      ) : (
        <div className="freePlayerSection">
          <div className="freePlayerWrap">
            {details?.streamUrl && !useEmbed ? (
              <ReactPlayer
                url={details.streamUrl}
                controls
                playing={false}
                width="100%"
                height="100%"
                onError={() => setUseEmbed(true)}
                config={{
                  file: {
                    attributes: {
                      poster: getArchiveThumb(identifier),
                    },
                  },
                }}
              />
            ) : (
              <iframe
                src={details?.embedUrl}
                title={title}
                allowFullScreen
                className="archiveIframe"
              />
            )}
          </div>

          <div className="freeMetaInfo">
            <div className="freeMetaTop">
              <h1>{title}</h1>
              <span className="freeBadgeInline">Public Domain • Free Stream</span>
            </div>
            {year && <p className="freeYear">Year: {year}</p>}
            {description && (
              <p
                className="freeDesc"
                dangerouslySetInnerHTML={{ __html: description }}
              />
            )}
          </div>
        </div>
      )}

      <div className="freeRelatedSection">
        <h3 className="mainTitle">More Free Movies</h3>
        {related.length === 0 ? (
          <ListShimmer count={6} />
        ) : (
          <div className="listsWrap">
            {related.map((movie) => (
              <FreeMovieCard movie={movie} key={movie.identifier} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default FreeMovieDetails
