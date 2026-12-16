import { useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import MovieCard from '../MovieCard/MovieCard'
import { ListShimmer } from '../../Shimmer/Shimmer'
import '../../pages/MovieList/MovieList.css'

const SORT_OPTIONS = [
  { label: 'Most Popular', value: 'popularity.desc' },
  { label: 'Top Rated', value: 'vote_average.desc&vote_count.gte=100' },
  { label: 'Newest First', value: 'primary_release_date.desc' },
]

/**
 * Shared paginated media grid with genre, year, and sort filters plus shimmer loading.
 */
const PagedMediaList = ({ title, requestUrl, genreUrl, mediaType = 'movie' }) => {
  const [items, setItems] = useState([])
  const [genres, setGenres] = useState([])
  const [selectedGenre, setSelectedGenre] = useState('')
  const [sortBy, setSortBy] = useState('popularity.desc')
  const [selectedYear, setSelectedYear] = useState('')
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [hasMore, setHasMore] = useState(true)
  const loadingRef = useRef(true)

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear()
    return Array.from({ length: 30 }, (_, idx) => String(currentYear - idx))
  }, [])

  useEffect(() => {
    if (!genreUrl) return
    let isMounted = true
    axios.get(genreUrl)
      .then((res) => {
        if (isMounted) setGenres(res?.data?.genres || [])
      })
      .catch((err) => console.log(err))

    return () => {
      isMounted = false
    }
  }, [genreUrl])

  useEffect(() => {
    let isMounted = true
    loadingRef.current = true
    setIsLoading(true)

    const effectiveSort =
      mediaType === 'tv' && sortBy === 'primary_release_date.desc'
        ? 'first_air_date.desc'
        : sortBy

    const yearParam = selectedYear
      ? mediaType === 'tv'
        ? `&first_air_date_year=${selectedYear}`
        : `&primary_release_year=${selectedYear}`
      : ''

    const genreParam = selectedGenre ? `&with_genres=${selectedGenre}` : ''
    const url = `${requestUrl}&page=${page}&sort_by=${effectiveSort}${genreParam}${yearParam}`

    axios.get(url)
      .then((response) => {
        if (!isMounted) return
        const results = response?.data?.results || []
        const totalPages = response?.data?.total_pages
        setItems((prev) => (page === 1 ? results : [...prev, ...results]))
        if (totalPages && page >= totalPages) {
          setHasMore(false)
        } else {
          setHasMore(results.length > 0)
        }
      })
      .catch((err) => {
        console.log(err)
      })
      .finally(() => {
        if (isMounted) {
          loadingRef.current = false
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [requestUrl, page, selectedGenre, sortBy, selectedYear, mediaType])

  useEffect(() => {
    const scrollHandle = () => {
      if (loadingRef.current || !hasMore) return
      if (
        window.innerHeight + document.documentElement.scrollTop + 1 >=
        document.documentElement.scrollHeight - 80
      ) {
        loadingRef.current = true
        setPage((prev) => prev + 1)
      }
    }

    window.addEventListener('scroll', scrollHandle)
    return () => {
      window.removeEventListener('scroll', scrollHandle)
    }
  }, [hasMore])

  const handleFilterChange = (updater) => {
    setItems([])
    setHasMore(true)
    setPage(1)
    updater()
  }

  return (
    <div className='mainContainer withSpace'>
      <div className='browseHeader'>
        <div className="mainTitle">{title}</div>
        <div className='browseControls'>
          <select
            className='browseSelect'
            value={sortBy}
            onChange={(e) => handleFilterChange(() => setSortBy(e.target.value))}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            className='browseSelect'
            value={selectedYear}
            onChange={(e) => handleFilterChange(() => setSelectedYear(e.target.value))}
          >
            <option value=''>All Years</option>
            {years.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {genres.length > 0 && (
        <div className='genreFilterBar'>
          <button
            type='button'
            className={selectedGenre === '' ? 'genreChip active' : 'genreChip'}
            onClick={() => handleFilterChange(() => setSelectedGenre(''))}
          >
            All Genres
          </button>
          {genres.map((genre) => (
            <button
              key={genre.id}
              type='button'
              className={
                selectedGenre === String(genre.id) ? 'genreChip active' : 'genreChip'
              }
              onClick={() =>
                handleFilterChange(() =>
                  setSelectedGenre(
                    selectedGenre === String(genre.id) ? '' : String(genre.id)
                  )
                )
              }
            >
              {genre.name}
            </button>
          ))}
        </div>
      )}

      {isLoading && items.length === 0 ? (
        <ListShimmer />
      ) : items.length === 0 ? (
        <div className='browseEmpty'>No titles match the selected filters.</div>
      ) : (
        <>
          <div className="listsWrap">
            {items.map((item, idx) => (
              <MovieCard
                ele={{ ...item, media_type: mediaType }}
                key={`${item?.id ?? 'item'}-${idx}`}
              />
            ))}
          </div>
          {isLoading && <ListShimmer count={6} className="loadMoreShimmer" />}
        </>
      )}
    </div>
  )
}

export default PagedMediaList
