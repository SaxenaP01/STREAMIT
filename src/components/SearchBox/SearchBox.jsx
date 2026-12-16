import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import axios from 'axios'
import { SEARCH_URL } from '../../utils/config'
import { VIBE_PRESETS } from '../../ml/vibeSearch'

const RECENT_SEARCHES_KEY = 'streamit_recent_searches'

const readRecentSearches = () => {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const saveRecentSearch = (term) => {
  try {
    const existing = readRecentSearches().filter(
      (item) => item.toLowerCase() !== term.toLowerCase()
    )
    const next = [term, ...existing].slice(0, 6)
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next))
  } catch {
    // ignore storage errors
  }
}

const SearchBox = ({ setSearchShow }) => {
  const navigate = useNavigate()
  const imgBaseUrl = useSelector((store) => store.home.url)
  const [query, setQuery] = useState('')
  const [searchMode, setSearchMode] = useState('title')
  const [suggestions, setSuggestions] = useState([])
  const [recentSearches, setRecentSearches] = useState(readRecentSearches)
  const [isSearching, setIsSearching] = useState(false)
  const boxRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setSearchShow(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [setSearchShow])

  useEffect(() => {
    const trimmed = query.trim()
    if (searchMode === 'vibe' || trimmed.length < 2) {
      setSuggestions([])
      setIsSearching(false)
      return
    }

    let isMounted = true
    setIsSearching(true)
    const timer = setTimeout(() => {
      axios
        .get(`${SEARCH_URL}&query=${encodeURIComponent(trimmed)}`)
        .then((res) => {
          if (isMounted) {
            setSuggestions((res?.data?.results || []).slice(0, 6))
          }
        })
        .catch((err) => console.log(err))
        .finally(() => {
          if (isMounted) setIsSearching(false)
        })
    }, 350)

    return () => {
      isMounted = false
      clearTimeout(timer)
    }
  }, [query, searchMode])

  const submitQuery = (term, forcedMode = searchMode) => {
    const trimmed = term.trim()
    if (!trimmed) return
    saveRecentSearch(trimmed)
    setRecentSearches(readRecentSearches())
    setSearchShow(false)
    const suffix = forcedMode === 'vibe' ? '?mode=vibe' : ''
    navigate(`/search/${encodeURIComponent(trimmed)}${suffix}`)
  }

  const handleSelectSuggestion = (item) => {
    setSearchShow(false)
    if (item.media_type === 'person') {
      navigate(`/person/${item.id}`)
    } else {
      const type = item.media_type || (item.first_air_date ? 'tv' : 'movie')
      navigate(`/${type}/${item.id}`)
    }
    window.scroll(0, 0)
  }

  return (
    <div className='searchBox' ref={boxRef}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submitQuery(query)
        }}
      >
        <input
          type='text'
          autoFocus
          placeholder={
            searchMode === 'vibe'
              ? "Try: 'mind-bending sci-fi with a twist' or 'cozy 90s comedy'"
              : 'Search Movies, TV Shows & People'
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className='submitBtn' type='submit'>
          {searchMode === 'vibe' ? 'Vibe AI' : 'Search'}
        </button>
      </form>

      <div className='searchModeBar'>
        <button
          type='button'
          className={searchMode === 'title' ? 'searchModePill active' : 'searchModePill'}
          onClick={() => setSearchMode('title')}
        >
          Title Search
        </button>
        <button
          type='button'
          className={searchMode === 'vibe' ? 'searchModePill active' : 'searchModePill'}
          onClick={() => setSearchMode('vibe')}
        >
          AI Vibe Search
        </button>
      </div>

      {searchMode === 'vibe' ? (
        <div className='searchSuggestions'>
          <div className='suggestionHeader'>
            <span>AI Mood Presets — click or type any vibe</span>
          </div>
          <div className='recentTags'>
            {VIBE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type='button'
                className='recentTag vibePresetTag'
                onClick={() => submitQuery(preset.query, 'vibe')}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      ) : query.trim().length >= 2 ? (
        <div className='searchSuggestions'>
          {isSearching ? (
            <div className='suggestionStatus'>Searching...</div>
          ) : suggestions.length === 0 ? (
            <div className='suggestionStatus'>No instant matches found</div>
          ) : (
            suggestions.map((item) => {
              const thumb = item.poster_path || item.profile_path
              const title = item.title || item.name
              const year = (item.release_date || item.first_air_date || '').slice(0, 4)
              return (
                <div
                  key={`${item.media_type}-${item.id}`}
                  className='suggestionItem'
                  onClick={() => handleSelectSuggestion(item)}
                >
                  {thumb && imgBaseUrl ? (
                    <img src={imgBaseUrl + thumb} alt={title} />
                  ) : (
                    <div className='suggestionThumbFallback'>N/A</div>
                  )}
                  <div className='suggestionInfo'>
                    <div className='suggestionTitle'>{title}</div>
                    <div className='suggestionMeta'>
                      <span className='suggestionType'>
                        {(item.media_type || 'movie').toUpperCase()}
                      </span>
                      {year && <span>{year}</span>}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      ) : (
        recentSearches.length > 0 && (
          <div className='searchSuggestions'>
            <div className='suggestionHeader'>
              <span>Recent Searches</span>
              <button
                type='button'
                onClick={() => {
                  localStorage.removeItem(RECENT_SEARCHES_KEY)
                  setRecentSearches([])
                }}
              >
                Clear
              </button>
            </div>
            <div className='recentTags'>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type='button'
                  className='recentTag'
                  onClick={() => submitQuery(term)}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  )
}

export default SearchBox
