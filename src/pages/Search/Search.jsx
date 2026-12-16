import { useEffect, useRef, useState } from 'react'
import './Search.css'
import axios from 'axios'
import { SEARCH_URL } from '../../utils/config'
import MovieCard from '../../components/MovieCard/MovieCard'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ReactComponent as ResultNotFound } from '../../assets/icons/ResultNotFound.svg'
import { ListShimmer } from '../../Shimmer/Shimmer'
import { VIBE_PRESETS, runVibeSearch } from '../../ml/vibeSearch'
import { TMDB_GENRES } from '../../ml/genres'

const SEARCH_TABS = [
  { key: 'all', label: 'All' },
  { key: 'movie', label: 'Movies' },
  { key: 'tv', label: 'TV Shows' },
  { key: 'person', label: 'People' },
]

const Search = () => {
  const { query } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const isVibeMode = searchParams.get('mode') === 'vibe'

  const [vibeInput, setVibeInput] = useState(query || '')
  const [vibeMeta, setVibeMeta] = useState(null)
  const [searchData, setSearchData] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const loadingRef = useRef(true)

  useEffect(() => {
    setVibeInput(query || '')
    setSearchData([])
    setVibeMeta(null)
    setPage(1)
    setHasMore(!isVibeMode)
    setActiveTab('all')
  }, [query, isVibeMode])

  useEffect(() => {
    let isMounted = true
    loadingRef.current = true
    setIsLoading(true)

    if (isVibeMode) {
      runVibeSearch(query)
        .then(({ results, parsed }) => {
          if (!isMounted) return
          setSearchData(results)
          setVibeMeta(parsed)
          setHasMore(false)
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
    }

    axios
      .get(`${SEARCH_URL}&query=${encodeURIComponent(query)}&page=${page}`)
      .then((response) => {
        if (!isMounted) return
        const results = response?.data?.results || []
        const totalPages = response?.data?.total_pages || 1
        setSearchData((prev) => (page === 1 ? results : [...prev, ...results]))
        setHasMore(page < totalPages && results.length > 0)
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
  }, [query, page, isVibeMode])

  useEffect(() => {
    if (isVibeMode) return undefined
    const handleScroll = () => {
      if (loadingRef.current || !hasMore) return
      if (
        window.innerHeight + document.documentElement.scrollTop + 1 >=
        document.documentElement.scrollHeight - 80
      ) {
        loadingRef.current = true
        setPage((prev) => prev + 1)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [hasMore, isVibeMode])

  const filteredData = searchData.filter((item) => {
    if (activeTab === 'all') return true
    return item?.media_type === activeTab
  })

  const availableTabs = isVibeMode
    ? SEARCH_TABS.filter((tab) => tab.key !== 'person')
    : SEARCH_TABS

  const toggleMode = (nextMode) => {
    if (nextMode === 'vibe') {
      setSearchParams({ mode: 'vibe' })
    } else {
      setSearchParams({})
    }
  }

  return (
    <div className="mainContainer withSpace">
      <div className="searchHeaderRow">
        <div>
          <h3 className='mainTitle'>
            {isVibeMode ? `AI Vibe Search: '${query}'` : `Search results of '${query}'`}
          </h3>
        </div>
        <div className="searchControlsGroup">
          <div className="searchFilterTabs">
            <button
              type="button"
              className={!isVibeMode ? 'searchTab active' : 'searchTab'}
              onClick={() => toggleMode('title')}
            >
              Title Search
            </button>
            <button
              type="button"
              className={isVibeMode ? 'searchTab active vibeActive' : 'searchTab'}
              onClick={() => toggleMode('vibe')}
            >
              AI Vibe Search
            </button>
          </div>
          {searchData.length > 0 && (
            <div className="searchFilterTabs">
              {availableTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={activeTab === tab.key ? 'searchTab active' : 'searchTab'}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {isVibeMode && (
        <div className="vibeSearchPanel">
          <form
            className="vibeInlineForm"
            onSubmit={(e) => {
              e.preventDefault()
              if (!vibeInput.trim()) return
              navigate(`/search/${encodeURIComponent(vibeInput.trim())}?mode=vibe`)
            }}
          >
            <input
              type="text"
              value={vibeInput}
              onChange={(e) => setVibeInput(e.target.value)}
              placeholder="Describe a mood, plot, or reference (e.g. 'dark detective thriller' or 'movies like Inception')"
            />
            <button type="submit">Find Vibe</button>
          </form>

          <div className="vibePresetChips">
            {VIBE_PRESETS.map((preset) => (
              <button
                type="button"
                key={preset.label}
                className="vibePresetBtn"
                onClick={() => navigate(`/search/${encodeURIComponent(preset.query)}?mode=vibe`)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {vibeMeta && (
            <div className="vibeUnderstanding">
              <span>AI Query Understanding:</span>
              {vibeMeta.genreIds.slice(0, 4).map((id) => (
                <span className="vibeTag" key={id}>
                  {TMDB_GENRES[id]}
                </span>
              ))}
              {vibeMeta.dateRange && (
                <span className="vibeTag">Era: {vibeMeta.dateRange.label}</span>
              )}
              {vibeMeta.referenceTitle && (
                <span className="vibeTag">Like: {vibeMeta.referenceTitle}</span>
              )}
              {vibeMeta.hiddenGem && <span className="vibeTag">Hidden Gems</span>}
              {vibeMeta.expandedKeywords.slice(0, 4).map((kw) => (
                <span className="vibeTag muted" key={kw}>
                  #{kw}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {isLoading && searchData.length === 0 ? (
        <ListShimmer />
      ) : filteredData.length !== 0 ? (
        <>
          <div className="listsWrap searchList">
            {filteredData.map((data, idx) => (
              <MovieCard ele={data} key={`${data?.media_type}-${data?.id}-${idx}`} />
            ))}
          </div>
          {isLoading && <ListShimmer count={6} className="loadMoreShimmer" />}
        </>
      ) : (
        <div className='notFound'>
          <ResultNotFound />
          <h3 className='mainTitle'>Sorry, we couldn&apos;t find any results for your search.</h3>
          <h3 className='mainTitle'>Try switching between Title Search and AI Vibe Search above.</h3>
        </div>
      )}
    </div>
  )
}

export default Search
