import { useEffect, useState } from 'react'
import { fetchArchiveMovies } from '../../utils/archiveApi'
import FreeMovieCard from '../../components/FreeMovies/FreeMovieCard'
import { ListShimmer } from '../../Shimmer/Shimmer'
import '../MovieList/MovieList.css'
import './FreeMovies.css'

const FreeMovies = () => {
  const [movies, setMovies] = useState([])
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [hasMore, setHasMore] = useState(true)

  useEffect(() => {
    let isMounted = true
    setIsLoading(true)

    fetchArchiveMovies({ page, rows: 24, query })
      .then(({ docs, numFound }) => {
        if (!isMounted) return
        setMovies((prev) => (page === 1 ? docs : [...prev, ...docs]))
        setHasMore(page * 24 < numFound && docs.length > 0)
      })
      .catch((err) => {
        console.log(err)
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [page, query])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setMovies([])
    setPage(1)
    setQuery(searchInput)
  }

  return (
    <div className="mainContainer withSpace freeMoviesPage">
      <div className="freeMoviesHeader">
        <div>
          <h2 className="mainTitle">Free Public Domain Movies</h2>
          <p className="freeSubtitle">
            Full-length classics streamed legally from Internet Archive
          </p>
        </div>

        <form className="freeSearchForm" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="Filter free movies (e.g. Chaplin, Night, Sci-Fi)..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit">Filter</button>
          {query && (
            <button
              type="button"
              className="clearBtn"
              onClick={() => {
                setSearchInput('')
                setMovies([])
                setPage(1)
                setQuery('')
              }}
            >
              Reset
            </button>
          )}
        </form>
      </div>

      {isLoading && movies.length === 0 ? (
        <ListShimmer />
      ) : movies.length === 0 ? (
        <div className="emptyState">
          <p>No free public-domain titles matched your filter.</p>
        </div>
      ) : (
        <>
          <div className="listsWrap">
            {movies.map((movie, idx) => (
              <FreeMovieCard movie={movie} key={`${movie.identifier}-${idx}`} />
            ))}
          </div>
          {isLoading && <ListShimmer count={6} className="loadMoreShimmer" />}
          {!isLoading && hasMore && (
            <div className="loadMoreWrap">
              <button className="loadMoreBtn" onClick={() => setPage((p) => p + 1)}>
                Load More Free Movies
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default FreeMovies
