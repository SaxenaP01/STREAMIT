import axios from 'axios'

const ARCHIVE_SEARCH_URL = 'https://archive.org/advancedsearch.php'
const ARCHIVE_METADATA_URL = 'https://archive.org/metadata'

export const getArchiveThumb = (identifier) =>
  `https://archive.org/services/img/${identifier}`

/**
 * Fetches legal public-domain feature films from Internet Archive.
 */
export const fetchArchiveMovies = async ({ page = 1, rows = 24, query = '' } = {}) => {
  const baseQuery = 'collection:(feature_films) AND mediatype:(movies) AND format:(MPEG4)'
  const fullQuery = query.trim() ? `(${baseQuery}) AND title:(${query.trim()})` : baseQuery

  const response = await axios.get(ARCHIVE_SEARCH_URL, {
    params: {
      q: fullQuery,
      'fl[]': ['identifier', 'title', 'description', 'year', 'downloads', 'avg_rating'],
      'sort[]': 'downloads desc',
      rows,
      page,
      output: 'json',
    },
  })

  const docs = response?.data?.response?.docs || []
  const numFound = response?.data?.response?.numFound || 0
  return { docs, numFound }
}

/**
 * Fetches metadata and finds a playable MP4 stream URL for an Archive item.
 */
export const fetchArchiveMovieDetails = async (identifier) => {
  const response = await axios.get(`${ARCHIVE_METADATA_URL}/${identifier}`)
  const data = response?.data || {}
  const files = data.files || []

  const mp4File =
    files.find((file) => file.name?.endsWith('.mp4') && file.source === 'derivative') ||
    files.find((file) => file.name?.endsWith('.mp4'))

  const server = data.d1 || data.server || 'archive.org'
  const dir = data.dir || `/items/${identifier}`

  const streamUrl = mp4File
    ? `https://${server}${dir}/${encodeURIComponent(mp4File.name)}`
    : `https://archive.org/download/${identifier}`

  const embedUrl = `https://archive.org/embed/${identifier}`

  return {
    metadata: data.metadata || {},
    streamUrl: mp4File ? streamUrl : '',
    embedUrl,
    identifier,
  }
}
