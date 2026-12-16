import axios from 'axios'

// TMDB supports either a 32-char v3 API Key (?api_key=...) or an API Read Access Token (Bearer JWT)
const rawToken = (import.meta.env.VITE_TMDB_TOKEN || '').trim()
const rawApiKey = (import.meta.env.VITE_TMDB_API_KEY || '').trim()

// If a user pastes a JWT Read Access Token into VITE_TMDB_API_KEY, treat it as a Bearer token automatically
const isJwt = (val) => val.startsWith('eyJ') && val.includes('.')

export const TMDB_BEARER_TOKEN = rawToken || (isJwt(rawApiKey) ? rawApiKey : '')
export const API_KEY = !isJwt(rawApiKey) && rawApiKey ? rawApiKey : 'aa167268c1bc7a1c83b2bfbcb5'
export const OMDb_API_KEY = (import.meta.env.VITE_OMDB_API_KEY || '').trim()
export const BASE_URL = 'https://api.themoviedb.org/3'
export const OMDB_BASE_URL = 'https://www.omdbapi.com'

// Attach Bearer authentication automatically for TMDB requests when a Read Access Token is configured
axios.interceptors.request.use((config) => {
  if (TMDB_BEARER_TOKEN && config.url?.startsWith(BASE_URL)) {
    const cleanedUrl = config.url
      .replace(/([?&])api_key=[^&]*&?/, (_, prefix) => (prefix === '?' ? '?' : '&'))
      .replace(/[?&]$/, '')

    config.url = cleanedUrl
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${TMDB_BEARER_TOKEN}`
    config.headers.accept = 'application/json'
  }
  return config
})

export const requests = {
  fetchTrending: `${BASE_URL}/trending/all/week?api_key=${API_KEY}`,
  fetchTrendingDay: `${BASE_URL}/trending/all/day?api_key=${API_KEY}`,
  fetchTrendingWeek: `${BASE_URL}/trending/all/week?api_key=${API_KEY}`,
  fetchNetflixOriginals: `${BASE_URL}/discover/tv?api_key=${API_KEY}&with_networks=213`,
  fetchTopRated: `${BASE_URL}/movie/top_rated?api_key=${API_KEY}&language=en-US`,
  fetchActionMovies: `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=28`,
  fetchComedyMovies: `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=35`,
  fetchHorrorMovies: `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=27`,
  fetchRomanceMovies: `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=10749`,
  fetchUpcomingMovies: `${BASE_URL}/movie/upcoming?api_key=${API_KEY}`,
  fetchMovieDiscover: `${BASE_URL}/discover/movie?api_key=${API_KEY}`,
  fetchTv: `${BASE_URL}/discover/tv?api_key=${API_KEY}`,
  fetchMovieGenres: `${BASE_URL}/genre/movie/list?api_key=${API_KEY}`,
  fetchTvGenres: `${BASE_URL}/genre/tv/list?api_key=${API_KEY}`,
}

export const SEARCH_URL = `${BASE_URL}/search/multi?api_key=${API_KEY}`

export const getMediaUrl = (mediaType, id, endpoint = '') =>
  `${BASE_URL}/${mediaType}/${id}${endpoint ? `/${endpoint}` : ''}?api_key=${API_KEY}`

export const getPersonUrl = (id, endpoint = '') =>
  `${BASE_URL}/person/${id}${endpoint ? `/${endpoint}` : ''}?api_key=${API_KEY}`
