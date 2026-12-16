import axios from 'axios'
import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useParams } from 'react-router-dom'
import { getMediaUrl, OMDb_API_KEY, OMDB_BASE_URL } from '../../utils/config'
import { addRecentlyViewed } from '../../redux/homeSlice'
import DetailsBanner from '../../components/DetailsBanner/DetailsBanner'
import WatchProviders from '../../components/MediaExtras/WatchProviders'
import TvSeasons from '../../components/TvSeasons/TvSeasons'
import MovieCast from '../../components/MovieCast/MovieCast'
import OfficialVideos from '../../components/OfficialVideos/OfficialVideos'
import MediaGallery from '../../components/MediaExtras/MediaGallery'
import MediaReviews from '../../components/MediaExtras/MediaReviews'
import PosterAesthetic from '../../components/MediaExtras/PosterAesthetic'
import SimilarMovies from '../../components/SliderBlock/SimilarMovies'
import Recommendations from '../../components/SliderBlock/Recommendations'

const MovieDetails = () => {
  const { id, params } = useParams()
  const dispatch = useDispatch()

  const [movieDetails, SetMovieDetails] = useState(null)
  const [video, setVideo] = useState([])
  const [officialVideos, setOfficialVideos] = useState([])
  const [castDetails, setCastDetails] = useState(null)
  const [providers, setProviders] = useState({})
  const [reviews, setReviews] = useState([])
  const [backdrops, setBackdrops] = useState([])
  const [omdbRatings, setOmdbRatings] = useState(null)
  const [ambientColors, setAmbientColors] = useState(null)

  const [detailsLoading, setDetailsLoading] = useState(true)
  const [videosLoading, setVideosLoading] = useState(true)
  const [castLoading, setCastLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    setDetailsLoading(true)
    setVideosLoading(true)
    setCastLoading(true)
    SetMovieDetails(null)
    setVideo([])
    setOfficialVideos([])
    setCastDetails(null)
    setProviders({})
    setReviews([])
    setBackdrops([])
    setOmdbRatings(null)
    setAmbientColors(null)

    axios
      .get(getMediaUrl(params, id))
      .then((response) => {
        if (!isMounted) return
        const data = response.data
        SetMovieDetails(data)
        if (data?.id) {
          dispatch(addRecentlyViewed({ ...data, media_type: params }))
        }
        if (OMDb_API_KEY) {
          const fetchOmdb = (imdbId) => {
            if (!imdbId) return
            axios
              .get(`${OMDB_BASE_URL}/?i=${imdbId}&apikey=${OMDb_API_KEY}`)
              .then((omdbRes) => {
                if (isMounted && omdbRes?.data?.Ratings) {
                  setOmdbRatings(omdbRes.data.Ratings)
                }
              })
              .catch(() => {})
          }

          if (data?.imdb_id) {
            fetchOmdb(data.imdb_id)
          } else {
            axios
              .get(getMediaUrl(params, id, 'external_ids'))
              .then((extRes) => fetchOmdb(extRes?.data?.imdb_id))
              .catch(() => {})
          }
        }
      })
      .catch((err) => console.log(err))
      .finally(() => {
        if (isMounted) setDetailsLoading(false)
      })

    axios
      .get(getMediaUrl(params, id, 'videos'))
      .then((response) => {
        if (!isMounted) return
        const results = response?.data?.results || []
        setVideo(results)
        setOfficialVideos(results)
      })
      .catch((err) => console.log(err))
      .finally(() => {
        if (isMounted) setVideosLoading(false)
      })

    axios
      .get(getMediaUrl(params, id, 'credits'))
      .then((response) => {
        if (isMounted) setCastDetails(response?.data || null)
      })
      .catch((err) => console.log(err))
      .finally(() => {
        if (isMounted) setCastLoading(false)
      })

    axios
      .get(getMediaUrl(params, id, 'watch/providers'))
      .then((response) => {
        if (isMounted) setProviders(response?.data?.results || {})
      })
      .catch((err) => console.log(err))

    axios
      .get(getMediaUrl(params, id, 'reviews'))
      .then((response) => {
        if (isMounted) setReviews(response?.data?.results || [])
      })
      .catch((err) => console.log(err))

    axios
      .get(getMediaUrl(params, id, 'images'))
      .then((response) => {
        if (isMounted) setBackdrops(response?.data?.backdrops || [])
      })
      .catch((err) => console.log(err))

    return () => {
      isMounted = false
    }
  }, [id, params, dispatch])

  return (
    <>
      <DetailsBanner
        movieDetails={movieDetails}
        video={video}
        omdbRatings={omdbRatings}
        mediaType={params}
        isLoading={detailsLoading}
        ambientColors={ambientColors}
      />
      <WatchProviders providers={providers} />
      {params === 'tv' && movieDetails?.seasons && (
        <TvSeasons tvId={id} seasons={movieDetails.seasons} />
      )}
      <MovieCast castDetails={castDetails} isLoading={castLoading} />
      <OfficialVideos videos={officialVideos} isLoading={videosLoading} />
      <PosterAesthetic
        movieDetails={movieDetails}
        mediaType={params}
        onPaletteExtracted={setAmbientColors}
      />
      <MediaGallery backdrops={backdrops} />
      <MediaReviews reviews={reviews} />
      <SimilarMovies id={id} params={params} />
      <Recommendations id={id} params={params} />
    </>
  )
}

export default MovieDetails
