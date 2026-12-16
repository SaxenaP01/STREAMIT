import axios from 'axios'
import { API_KEY, BASE_URL, SEARCH_URL, getMediaUrl } from '../utils/config'
import { TMDB_GENRES, normalizeGenreIds } from './genres'
import { buildTfIdfVectors, cosineSimilarityMap, tokenize } from './textVector'

export const VIBE_PRESETS = [
  { label: 'Mind-Bending', query: 'mind-bending sci-fi with a plot twist' },
  { label: 'Feel-Good', query: 'heartwarming feel-good comedy' },
  { label: 'Dark & Gritty', query: 'dark gritty crime detective thriller' },
  { label: 'Adrenaline Rush', query: 'intense action heist survival' },
  { label: 'Tearjerker', query: 'emotional heartbreaking drama romance' },
  { label: '90s Classics', query: 'best 90s hidden gem classics' },
]

const CONCEPT_MAP = [
  {
    triggers: ['mind', 'bending', 'mind-bending', 'twist', 'twists', 'dream', 'reality', 'simulation', 'memory', 'psychological', 'inception', 'trippy'],
    genres: [878, 9648, 53],
    keywords: ['twist', 'mind', 'reality', 'memory', 'dream', 'time', 'secret', 'conspiracy', 'illusion'],
    label: 'Mind-Bending',
  },
  {
    triggers: ['scifi', 'sci-fi', 'space', 'cyberpunk', 'dystopian', 'alien', 'aliens', 'robot', 'future', 'time', 'travel', 'galaxy'],
    genres: [878, 12],
    keywords: ['space', 'future', 'alien', 'planet', 'technology', 'time', 'ai', 'dystopian', 'galaxy'],
    label: 'Sci-Fi',
  },
  {
    triggers: ['feel', 'good', 'feel-good', 'cozy', 'wholesome', 'uplifting', 'heartwarming', 'comfort', 'happy', 'cheerful'],
    genres: [35, 10751, 10749],
    keywords: ['friendship', 'love', 'family', 'hope', 'dream', 'kindness', 'home', 'heartwarming'],
    label: 'Feel-Good',
  },
  {
    triggers: ['funny', 'comedy', 'hilarious', 'laugh', 'humor', 'humour', 'romcom', 'parody', 'satire'],
    genres: [35],
    keywords: ['comedy', 'funny', 'misadventure', 'friends', 'chaotic', 'hilarious', 'wedding'],
    label: 'Comedy',
  },
  {
    triggers: ['dark', 'gritty', 'noir', 'bleak', 'detective', 'murder', 'serial', 'killer', 'crime', 'underworld', 'mafia'],
    genres: [80, 53, 9648],
    keywords: ['detective', 'murder', 'investigation', 'killer', 'crime', 'revenge', 'corrupt', 'shadow'],
    label: 'Dark & Gritty',
  },
  {
    triggers: ['action', 'adrenaline', 'intense', 'heist', 'spy', 'mission', 'explosion', 'martial', 'revenge', 'survival', 'chase'],
    genres: [28, 12, 53],
    keywords: ['mission', 'heist', 'agent', 'escape', 'fight', 'survival', 'chase', 'mercenary', 'assassin'],
    label: 'Action & Heist',
  },
  {
    triggers: ['scary', 'horror', 'creepy', 'ghost', 'haunted', 'supernatural', 'zombie', 'slasher', 'demon', 'terrifying'],
    genres: [27, 9648, 53],
    keywords: ['haunted', 'curse', 'terror', 'ghost', 'survival', 'nightmare', 'supernatural', 'evil'],
    label: 'Horror',
  },
  {
    triggers: ['romance', 'romantic', 'love', 'passion', 'couple', 'dating'],
    genres: [10749, 18],
    keywords: ['love', 'romance', 'relationship', 'heart', 'wedding', 'couple', 'affair'],
    label: 'Romance',
  },
  {
    triggers: ['tearjerker', 'sad', 'cry', 'emotional', 'heartbreaking', 'grief', 'drama', 'poignant'],
    genres: [18, 10749],
    keywords: ['family', 'loss', 'journey', 'sacrifice', 'bond', 'memory', 'struggle', 'tragedy'],
    label: 'Emotional Drama',
  },
  {
    triggers: ['fantasy', 'magic', 'wizard', 'dragon', 'medieval', 'myth', 'kingdom'],
    genres: [14, 12],
    keywords: ['magic', 'kingdom', 'ancient', 'power', 'prophecy', 'creature', 'quest'],
    label: 'Fantasy',
  },
  {
    triggers: ['animated', 'animation', 'anime', 'pixar', 'ghibli', 'cartoon', 'kids'],
    genres: [16, 10751],
    keywords: ['adventure', 'spirit', 'magic', 'friendship', 'journey', 'young'],
    label: 'Animation',
  },
  {
    triggers: ['war', 'battle', 'soldier', 'military', 'history', 'historical', 'biopic', 'true'],
    genres: [10752, 36, 18],
    keywords: ['war', 'soldier', 'history', 'mission', 'courage', 'battle', 'true'],
    label: 'History & War',
  },
]

const DECADE_PATTERNS = [
  { regex: /\b(70s|1970s)\b/i, start: '1970-01-01', end: '1979-12-31', label: '1970s' },
  { regex: /\b(80s|1980s)\b/i, start: '1980-01-01', end: '1989-12-31', label: '1980s' },
  { regex: /\b(90s|1990s)\b/i, start: '1990-01-01', end: '1999-12-31', label: '1990s' },
  { regex: /\b(2000s|00s)\b/i, start: '2000-01-01', end: '2009-12-31', label: '2000s' },
  { regex: /\b(2010s|10s)\b/i, start: '2010-01-01', end: '2019-12-31', label: '2010s' },
  { regex: /\b(2020s|recent|latest|modern|new)\b/i, start: '2020-01-01', end: '', label: '2020s' },
  { regex: /\b(classic|classics|old|vintage)\b/i, start: '', end: '1999-12-31', label: 'Classics' },
]

/**
 * Parse a natural-language / mood query into TMDB discover parameters,
 * reference movie seeds ("like Inception"), and expanded semantic tokens.
 */
export const parseVibeQuery = (rawQuery = '') => {
  const query = rawQuery.trim()
  const lower = query.toLowerCase()
  const rawTokens = lower.replace(/[^a-z0-9-\s]/g, ' ').split(/\s+/).filter(Boolean)

  const inferredGenres = new Set()
  const expandedKeywords = new Set(tokenize(query))
  const conceptLabels = []

  for (const concept of CONCEPT_MAP) {
    const matched = concept.triggers.some(
      (trigger) => lower.includes(trigger) || rawTokens.includes(trigger)
    )
    if (matched) {
      concept.genres.forEach((g) => inferredGenres.add(g))
      concept.keywords.forEach((k) => expandedKeywords.add(k))
      conceptLabels.push(concept.label)
    }
  }

  let dateRange = null
  for (const dec of DECADE_PATTERNS) {
    if (dec.regex.test(query)) {
      dateRange = dec
      break
    }
  }

  let mediaPreference = 'both'
  if (/\b(tv|series|shows?|sitcom|kdrama|k-drama|anime)\b/i.test(query)) {
    mediaPreference = 'tv'
  } else if (/\b(movies?|films?)\b/i.test(query)) {
    mediaPreference = 'movie'
  }

  const hiddenGem = /\b(hidden\s*gem|underrated|overlooked|indie)\b/i.test(query)
  const highRated = hiddenGem || /\b(best|top|great|masterpiece|acclaimed|classic)\b/i.test(query)

  const likeMatch = query.match(/\b(?:like|similar\s+to|vibes?\s+of)\s+([a-z0-9\s:'-]{2,40})/i)
  const referenceTitle = likeMatch ? likeMatch[1].trim() : ''

  return {
    query,
    genreIds: Array.from(inferredGenres),
    conceptLabels,
    expandedKeywords: Array.from(expandedKeywords),
    dateRange,
    mediaPreference,
    hiddenGem,
    highRated,
    referenceTitle,
  }
}

/**
 * Execute semantic + mood discovery against TMDB and rank results with TF-IDF cosine similarity.
 */
export const runVibeSearch = async (rawQuery) => {
  const parsed = parseVibeQuery(rawQuery)
  if (!parsed.query) {
    return { results: [], parsed }
  }

  const candidateCalls = []

  const buildDiscoverUrl = (type) => {
    const params = new URLSearchParams({
      api_key: API_KEY,
      sort_by: parsed.highRated ? 'vote_average.desc' : 'popularity.desc',
      'vote_count.gte': parsed.hiddenGem ? '120' : parsed.highRated ? '350' : '80',
    })
    if (parsed.genreIds.length > 0) {
      params.set('with_genres', parsed.genreIds.slice(0, 3).join('|'))
    }
    if (parsed.hiddenGem) {
      params.set('vote_average.gte', '7.2')
      params.set('popularity.lte', '75')
    } else if (parsed.highRated) {
      params.set('vote_average.gte', '7.3')
    }
    if (parsed.dateRange?.start) {
      params.set(type === 'tv' ? 'first_air_date.gte' : 'primary_release_date.gte', parsed.dateRange.start)
    }
    if (parsed.dateRange?.end) {
      params.set(type === 'tv' ? 'first_air_date.lte' : 'primary_release_date.lte', parsed.dateRange.end)
    }
    return `${BASE_URL}/discover/${type}?${params.toString()}`
  }

  if (parsed.mediaPreference === 'movie' || parsed.mediaPreference === 'both') {
    candidateCalls.push(
      axios
        .get(buildDiscoverUrl('movie'))
        .then((r) => (r?.data?.results || []).map((item) => ({ ...item, media_type: 'movie' })))
        .catch(() => [])
    )
  }
  if (parsed.mediaPreference === 'tv' || parsed.mediaPreference === 'both') {
    candidateCalls.push(
      axios
        .get(buildDiscoverUrl('tv'))
        .then((r) => (r?.data?.results || []).map((item) => ({ ...item, media_type: 'tv' })))
        .catch(() => [])
    )
  }

  // Also include multi-search hits for direct keyword / title relevance
  candidateCalls.push(
    axios
      .get(`${SEARCH_URL}&query=${encodeURIComponent(parsed.referenceTitle || parsed.query)}`)
      .then((r) => r?.data?.results || [])
      .catch(() => [])
  )

  // If user queried "like <Title>", pull TMDB recommendations for that reference title
  if (parsed.referenceTitle) {
    try {
      const refRes = await axios.get(`${SEARCH_URL}&query=${encodeURIComponent(parsed.referenceTitle)}`)
      const topHit = (refRes?.data?.results || []).find(
        (item) => item?.id && (item.media_type === 'movie' || item.media_type === 'tv')
      )
      if (topHit) {
        candidateCalls.push(
          axios
            .get(getMediaUrl(topHit.media_type, topHit.id, 'recommendations'))
            .then((r) =>
              (r?.data?.results || []).map((item) => ({ ...item, media_type: topHit.media_type }))
            )
            .catch(() => [])
        )
        candidateCalls.push(
          axios
            .get(getMediaUrl(topHit.media_type, topHit.id, 'similar'))
            .then((r) =>
              (r?.data?.results || []).map((item) => ({ ...item, media_type: topHit.media_type }))
            )
            .catch(() => [])
        )
      }
    } catch {
      // Ignore reference lookup errors
    }
  }

  const batches = await Promise.all(candidateCalls)
  const deduped = new Map()
  for (const batch of batches) {
    for (const item of batch) {
      if (!item?.id || !item?.poster_path || item.media_type === 'person') continue
      const mediaType = item.media_type || (item.first_air_date ? 'tv' : 'movie')
      const key = `${mediaType}:${item.id}`
      if (!deduped.has(key)) {
        deduped.set(key, { ...item, media_type: mediaType })
      }
    }
  }

  const candidates = Array.from(deduped.values())
  if (candidates.length === 0) {
    return { results: [], parsed }
  }

  // Build TF-IDF vectors for semantic query + candidates
  const queryTokens = Array.from(new Set([...tokenize(parsed.query), ...parsed.expandedKeywords]))
  const candDocs = candidates.map((item) => {
    const genreText = normalizeGenreIds(item)
      .map((id) => TMDB_GENRES[id] || '')
      .join(' ')
    return tokenize(`${item.title || item.name || ''} ${genreText} ${item.overview || ''}`)
  })

  const vectors = buildTfIdfVectors([queryTokens, ...candDocs])
  const queryVec = vectors[0]
  const candVecs = vectors.slice(1)

  const targetGenreSet = new Set(parsed.genreIds)

  const ranked = candidates
    .map((item, idx) => {
      const textSim = cosineSimilarityMap(queryVec, candVecs[idx])
      const candGenres = normalizeGenreIds(item)
      const genreMatches = candGenres.filter((id) => targetGenreSet.has(id)).length
      const genreScore =
        targetGenreSet.size > 0 ? Math.min(1, genreMatches / Math.min(2, targetGenreSet.size)) : 0.4
      const ratingScore = Math.min(1, (Number(item.vote_average) || 5) / 10)

      const score = 0.45 * textSim + 0.38 * genreScore + 0.17 * ratingScore
      const mlMatchScore = Math.min(98, Math.max(62, Math.round(60 + score * 44)))

      return {
        score,
        entry: {
          ...item,
          mlMatchScore,
          mlReason:
            parsed.conceptLabels.length > 0
              ? `Vibe Match: ${parsed.conceptLabels.slice(0, 2).join(' • ')}`
              : 'Semantic Vibe Match',
        },
      }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 24)
    .map((wrapped) => wrapped.entry)

  return { results: ranked, parsed }
}
