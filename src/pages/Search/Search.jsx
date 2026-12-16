import { useEffect, useRef, useState } from 'react'
import './Search.css'
import axios from 'axios'
import { SEARCH_URL } from '../../utils/config'
import MovieCard from '../../components/MovieCard/MovieCard'
import { useParams } from 'react-router-dom'
import { ReactComponent as ResultNotFound } from '../../assets/icons/ResultNotFound.svg'
import { ListShimmer } from '../../Shimmer/Shimmer'

const SEARCH_TABS = [
  { key: 'all', label: 'All' },
  { key: 'movie', label: 'Movies' },
  { key: 'tv', label: 'TV Shows' },
  { key: 'person', label: 'People' },
]

const Search = () => {
  const { query } = useParams()

  const [searchData, setSearchData] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const loadingRef = useRef(true)

  useEffect(() => {
    setSearchData([])
    setPage(1)
    setHasMore(true)
    setActiveTab('all')
  }, [query])

  useEffect(() => {
    let isMounted = true
    loadingRef.current = true
    setIsLoading(true)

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
  }, [query, page])

  useEffect(() => {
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
  }, [hasMore])

  const filteredData = searchData.filter((item) => {
    if (activeTab === 'all') return true
    return item?.media_type === activeTab
  })

  return (
    <div className="mainContainer withSpace">
      <div className="searchHeaderRow">
        <h3 className='mainTitle'>{`Search results of '${query}'`}</h3>
        {searchData.length > 0 && (
          <div className="searchFilterTabs">
            {SEARCH_TABS.map((tab) => (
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
          <h3 className='mainTitle'>Please make sure your search term is spelled correctly and try again.</h3>
        </div>
      )}
    </div>
  )
}

export default Search
