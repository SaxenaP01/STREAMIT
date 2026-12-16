/**
 * Shared TMDB genre ID <-> label mapping for movies and TV shows.
 */
export const TMDB_GENRES = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
  10759: 'Action & Adventure',
  10762: 'Kids',
  10763: 'News',
  10764: 'Reality',
  10765: 'Sci-Fi & Fantasy',
  10766: 'Soap',
  10767: 'Talk',
  10768: 'War & Politics',
}

/**
 * Normalize TV-specific compound TMDB genre IDs to base genre IDs so
 * movies and TV shows share a unified feature space.
 */
export const normalizeGenreIds = (item) => {
  const rawIds = Array.isArray(item?.genre_ids)
    ? item.genre_ids
    : Array.isArray(item?.genres)
    ? item.genres.map((g) => g.id)
    : []

  const expanded = new Set()
  for (const id of rawIds) {
    if (!id) continue
    expanded.add(id)
    if (id === 10759) {
      expanded.add(28)
      expanded.add(12)
    } else if (id === 10765) {
      expanded.add(878)
      expanded.add(14)
    } else if (id === 10768) {
      expanded.add(10752)
    }
  }
  return Array.from(expanded)
}

export const getGenreNames = (item) =>
  normalizeGenreIds(item)
    .map((id) => TMDB_GENRES[id])
    .filter(Boolean)
