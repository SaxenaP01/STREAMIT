import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Errors from './components/Errors/Errors'
import Home from './pages/Home/Home'
import { useEffect, useState } from 'react'
import axios from 'axios'
import { BASE_URL, API_KEY } from './utils/config'
import { useDispatch } from 'react-redux'
import { getUrl } from './redux/homeSlice'
import MovieDetails from './pages/MovieDetails/MovieDetails'
import MovieList from './pages/MovieList/MovieList'
import TvList from './pages/TvList/TvList'
import Search from './pages/Search/Search'
import FreeMovies from './pages/FreeMovies/FreeMovies'
import FreeMovieDetails from './pages/FreeMovieDetails/FreeMovieDetails'
import Watchlist from './pages/Watchlist/Watchlist'
import PersonDetails from './pages/PersonDetails/PersonDetails'

const App = () => {
  const [data, setData] = useState(false)
  const [authError, setAuthError] = useState(false)
  const dispatch = useDispatch()

  useEffect(() => {
    axios
      .get(`${BASE_URL}/configuration?api_key=${API_KEY}`)
      .then((response) => {
        dispatch(
          getUrl(
            response?.data?.images?.base_url +
              response?.data?.images?.backdrop_sizes.filter((e) => e === 'original')
          )
        )
        setAuthError(false)
        setData(true)
      })
      .catch((err) => {
        console.log(err)
        if (err?.response?.status === 401) {
          setAuthError(true)
        }
      })
  }, [dispatch])

  return (
    <BrowserRouter>
      {authError && (
        <div className='apiAuthBanner'>
          <div className='mainContainer apiAuthBannerInner'>
            <span>
              TMDB returned <strong>401 Unauthorized</strong>. Add your own free TMDB{' '}
              <code>VITE_TMDB_TOKEN</code> or <code>VITE_TMDB_API_KEY</code> in{' '}
              <code>.env</code> (from <strong>themoviedb.org/settings/api</strong>) and restart{' '}
              <code>npm run dev</code>. Free Public Domain movies under <strong>Free Movies</strong>{' '}
              still work without a TMDB key.
            </span>
            <button type='button' onClick={() => setAuthError(false)}>
              Dismiss
            </button>
          </div>
        </div>
      )}
      <Routes>
        <Route path='/' element={<Layout />}>
          <Route index element={<Home data={data} />} />
          <Route path='/:params/:id' element={<MovieDetails />} />
          <Route path='/movie' element={<MovieList />} />
          <Route path='/tv' element={<TvList />} />
          <Route path='/free-movies' element={<FreeMovies />} />
          <Route path='/free-movie/:identifier' element={<FreeMovieDetails />} />
          <Route path='/watchlist' element={<Watchlist />} />
          <Route path='/person/:id' element={<PersonDetails />} />
          <Route path='/search/:query' element={<Search />} />
          <Route path='*' element={<Errors />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
