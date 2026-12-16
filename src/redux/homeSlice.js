import { createSlice } from '@reduxjs/toolkit'

const WATCHLIST_KEY = 'streamit_watchlist'
const HISTORY_KEY = 'streamit_recently_viewed'

const readStorage = (key) => {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota / private-browsing errors
  }
}

const normalizeItem = (item) => {
  const mediaType = item.media_type || (item.first_air_date || item.original_name ? 'tv' : 'movie')
  const genreIds = Array.isArray(item.genre_ids)
    ? item.genre_ids
    : Array.isArray(item.genres)
    ? item.genres.map((g) => g.id).filter(Boolean)
    : []
  return {
    id: item.id,
    media_type: mediaType,
    title: item.title || item.name || item.original_title || item.original_name || '',
    poster_path: item.poster_path || null,
    vote_average: item.vote_average || 0,
    release_date: item.release_date || item.first_air_date || '',
    first_air_date: item.first_air_date || null,
    genre_ids: genreIds,
    overview: item.overview || '',
    popularity: item.popularity || 0,
  }
}

const homeSlice = createSlice({
  name: 'home',
  initialState: {
    url: '',
    watchlist: readStorage(WATCHLIST_KEY),
    recentlyViewed: readStorage(HISTORY_KEY),
  },
  reducers: {
    getUrl: (state, action) => {
      state.url = action.payload
    },
    toggleWatchlist: (state, action) => {
      const normalized = normalizeItem(action.payload)
      if (!normalized.id) return
      const exists = state.watchlist.some(
        (entry) =>
          String(entry.id) === String(normalized.id) &&
          entry.media_type === normalized.media_type
      )
      state.watchlist = exists
        ? state.watchlist.filter(
            (entry) =>
              !(
                String(entry.id) === String(normalized.id) &&
                entry.media_type === normalized.media_type
              )
          )
        : [normalized, ...state.watchlist]
      writeStorage(WATCHLIST_KEY, state.watchlist)
    },
    addRecentlyViewed: (state, action) => {
      const normalized = normalizeItem(action.payload)
      if (!normalized.id) return
      const filtered = state.recentlyViewed.filter(
        (entry) =>
          !(
            String(entry.id) === String(normalized.id) &&
            entry.media_type === normalized.media_type
          )
      )
      state.recentlyViewed = [normalized, ...filtered].slice(0, 15)
      writeStorage(HISTORY_KEY, state.recentlyViewed)
    },
    clearRecentlyViewed: (state) => {
      state.recentlyViewed = []
      writeStorage(HISTORY_KEY, [])
    },
  },
})

export const { getUrl, toggleWatchlist, addRecentlyViewed, clearRecentlyViewed } = homeSlice.actions
export default homeSlice.reducer
