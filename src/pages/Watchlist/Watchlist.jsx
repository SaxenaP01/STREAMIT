import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import MovieCard from '../../components/MovieCard/MovieCard'
import '../MovieList/MovieList.css'
import './Watchlist.css'

const Watchlist = () => {
  const watchlist = useSelector((store) => store.home.watchlist)
  const [filter, setFilter] = useState('all')

  const filtered = watchlist.filter((item) => {
    if (filter === 'all') return true
    return item.media_type === filter
  })

  return (
    <div className="mainContainer withSpace watchlistPage">
      <div className="watchlistHeader">
        <h2 className="mainTitle">My Watchlist ({watchlist.length})</h2>
        <div className="filterTabs">
          {['all', 'movie', 'tv'].map((tab) => (
            <button
              key={tab}
              className={filter === tab ? 'filterTab active' : 'filterTab'}
              onClick={() => setFilter(tab)}
            >
              {tab === 'all' ? 'All' : tab === 'movie' ? 'Movies' : 'TV Shows'}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="watchlistEmpty">
          <h3>Your watchlist is empty</h3>
          <p>Click the bookmark icon on any movie or TV show to save it here for later.</p>
          <Link to="/" className="exploreBtn">
            Explore Movies & Shows
          </Link>
        </div>
      ) : (
        <div className="listsWrap">
          {filtered.map((item) => (
            <MovieCard ele={item} key={`${item.media_type}-${item.id}`} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Watchlist
