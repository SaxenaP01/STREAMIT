import axios from 'axios'
import { API_KEY, BASE_URL, getMediaUrl, requests } from '../utils/config'
import { TMDB_GENRES, normalizeGenreIds } from './genres'
import {
  buildTfIdfVectors,
  buildWeightedCentroid,
  cosineSimilarityMap,
  tokenize,
} from './textVector'

const itemKey = (item) => {
  const type = item?.media_type || (item?.first_air_date || item?.original_name ? 'tv' : 'movie')
  return `${type}:${item?.id}`
}

const getYear = (item) => {
  const raw = item?.release_date || item?.first_air_date || ''
  const year = parseInt(String(raw).slice(0, 4), 10)
  return Number.isFinite(year) && year > 1900 ? year : null
}

const buildGenreVector = (item) => {
  const vec = new Map()
  const ids = normalizeGenreIds(item)
  for (const id of ids) {
    vec.set(String(id), 1)
  }
  return vec
}

/**
 * Combine watchlist (weight 1.5) and recentlyViewed (recency-decayed 1.0 -> 0.45)
 * into deduplicated weighted seed items.
 */
export const buildSeedList = (watchlist = [], recentlyViewed = []) => {
  const seedMap = new Map()

  recentlyViewed.forEach((item, idx) => {
    if (!item?.id) return
    const key = itemKey(item)
    const decay = Math.max(0.45, 1 - idx * 0.06)
    seedMap.set(key, { item, weight: decay })
  })

  watchlist.forEach((item) => {
    if (!item?.id) return
    const key = itemKey(item)
    const existing = seedMap.get(key)
    seedMap.set(key, {
      item: {
        ...existing?.item,
        ...item,
        genre_ids: item.genre_ids?.length ? item.genre_ids : existing?.item?.genre_ids || [],
        overview: item.overview || existing?.item?.overview || '',
      },
      weight: (existing?.weight || 0) + 1.5,
    })
  })

  return Array.from(seedMap.values()).sort((a, b) => b.weight - a.weight)
}

/**
 * Build a user taste profile (genre centroid, TF-IDF text centroid, era, rating, top themes)
 * from weighted seed items.
 */
export const buildTasteProfile = (weightedSeeds, seedTextVectors = null) => {
  if (!weightedSeeds || weightedSeeds.length === 0) {
    return null
  }

  const genreCentroid = buildWeightedCentroid(
    weightedSeeds.map(({ item, weight }) => ({
      vector: buildGenreVector(item),
      weight,
    }))
  )

  const computedVectors =
    seedTextVectors ||
    buildTfIdfVectors(
      weightedSeeds.map(({ item }) => tokenize(`${item.title || item.name || ''} ${item.overview || ''}`))
    )

  const textCentroid = buildWeightedCentroid(
    weightedSeeds.map(({ weight }, idx) => ({
      vector: computedVectors[idx],
      weight,
    }))
  )

  let yearSum = 0
  let yearWeight = 0
  let ratingSum = 0
  let ratingWeight = 0
  let movieWeight = 0
  let tvWeight = 0

  for (const { item, weight } of weightedSeeds) {
    const year = getYear(item)
    if (year) {
      yearSum += year * weight
      yearWeight += weight
    }
    if (item.vote_average > 0) {
      ratingSum += item.vote_average * weight
      ratingWeight += weight
    }
    const type = item.media_type || (item.first_air_date ? 'tv' : 'movie')
    if (type === 'tv') tvWeight += weight
    else movieWeight += weight
  }

  const topGenres = Array.from(genreCentroid.entries())
    .map(([id, score]) => ({
      id: Number(id),
      name: TMDB_GENRES[Number(id)],
      score,
    }))
    .filter((g) => g.name && !['Action & Adventure', 'Sci-Fi & Fantasy', 'War & Politics'].includes(g.name))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)

  const maxGenreScore = topGenres[0]?.score || 1
  const normalizedTopGenres = topGenres.map((g) => ({
    ...g,
    pct: Math.min(99, Math.max(15, Math.round((g.score / maxGenreScore) * 100))),
  }))

  const topThemes = Array.from(textCentroid.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([term]) => term)

  return {
    genreCentroid,
    textCentroid,
    preferredYear: yearWeight > 0 ? Math.round(yearSum / yearWeight) : null,
    preferredRating: ratingWeight > 0 ? ratingSum / ratingWeight : 7.0,
    movieAffinity: movieWeight / (movieWeight + tvWeight || 1),
    topGenres: normalizedTopGenres,
    topThemes,
    seedCount: weightedSeeds.length,
    topSeedTitle: weightedSeeds[0]?.item?.title || weightedSeeds[0]?.item?.name || '',
  }
}

/**
 * Score a candidate item against a user taste profile using cosine similarity
 * over TF-IDF text + multi-hot genre vectors + era/rating affinity.
 */
export const scoreCandidate = (item, profile, candidateTextVector, directSeedTitle = '') => {
  const genreSim = cosineSimilarityMap(buildGenreVector(item), profile.genreCentroid)
  const textSim = cosineSimilarityMap(candidateTextVector, profile.textCentroid)

  const candYear = getYear(item)
  const yearAffinity =
    profile.preferredYear && candYear
      ? Math.max(0, 1 - Math.abs(candYear - profile.preferredYear) / 45)
      : 0.5

  const candRating = Number(item.vote_average) || 6.0
  const qualityScore = Math.min(1, Math.max(0, candRating / 10))

  const candType = item.media_type || (item.first_air_date ? 'tv' : 'movie')
  const typeAffinity = candType === 'tv' ? 1 - profile.movieAffinity : profile.movieAffinity

  const collaborativeBoost = directSeedTitle ? 0.14 : 0
  const rawScore =
    0.42 * genreSim +
    0.32 * textSim +
    0.12 * qualityScore +
    0.08 * yearAffinity +
    0.06 * typeAffinity +
    collaborativeBoost

  const calibratedPct = Math.min(98, Math.max(60, Math.round(58 + rawScore * 46)))

  const candGenres = normalizeGenreIds(item)
    .map((id) => TMDB_GENRES[id])
    .filter(Boolean)
  const matchedGenres = profile.topGenres
    .map((g) => g.name)
    .filter((name) => candGenres.includes(name))
    .slice(0, 2)

  let mlReason = 'Matched to your viewing profile'
  if (directSeedTitle && matchedGenres.length > 0) {
    mlReason = `Because you liked ${directSeedTitle} • ${matchedGenres.join(', ')}`
  } else if (directSeedTitle) {
    mlReason = `Because you liked ${directSeedTitle}`
  } else if (matchedGenres.length > 0) {
    mlReason = `Matches your ${matchedGenres.join(' & ')} taste`
  } else if (profile.topThemes.length > 0) {
    mlReason = `Similar themes to your recent picks`
  }

  return {
    mlMatchScore: calibratedPct,
    mlReason,
    rawScore,
  }
}

const enrichSeedIfNeeded = async (seed) => {
  const { item } = seed
  const hasGenres = normalizeGenreIds(item).length > 0
  if (hasGenres && item.overview) return seed

  const type = item.media_type || (item.first_air_date ? 'tv' : 'movie')
  try {
    const res = await axios.get(getMediaUrl(type, item.id))
    const detail = res?.data
    if (!detail?.id) return seed
    return {
      ...seed,
      item: {
        ...item,
        ...detail,
        media_type: type,
        genre_ids: (detail.genres || []).map((g) => g.id).filter(Boolean),
      },
    }
  } catch {
    return seed
  }
}

/**
 * Fetch candidate pools from TMDB and rank personalized recommendations
 * using TF-IDF + genre cosine similarity against the user's watchlist & history.
 */
export const fetchPersonalizedRecommendations = async ({
  watchlist = [],
  recentlyViewed = [],
}) => {
  const initialSeeds = buildSeedList(watchlist, recentlyViewed)
  if (initialSeeds.length === 0) {
    return { recommendations: [], tasteProfile: null }
  }

  // Enrich top 4 seeds if they came from older localStorage entries without genre_ids/overview
  const enrichedHead = await Promise.all(initialSeeds.slice(0, 4).map(enrichSeedIfNeeded))
  const weightedSeeds = [...enrichedHead, ...initialSeeds.slice(4)]
  const prelimProfile = buildTasteProfile(weightedSeeds)

  const seenKeys = new Set(weightedSeeds.map(({ item }) => itemKey(item)))
  const topGenreIds = (prelimProfile?.topGenres || []).slice(0, 2).map((g) => g.id)
  const topSeed = weightedSeeds[0]?.item
  const topSeedType = topSeed?.media_type || (topSeed?.first_air_date ? 'tv' : 'movie')
  const secondSeed = weightedSeeds[1]?.item
  const secondSeedType = secondSeed?.media_type || (secondSeed?.first_air_date ? 'tv' : 'movie')

  const requestsList = [
    axios
      .get(getMediaUrl(topSeedType, topSeed.id, 'recommendations'))
      .then((r) => ({ items: r?.data?.results || [], type: topSeedType, seedTitle: topSeed.title || topSeed.name }))
      .catch(() => ({ items: [] })),
    axios
      .get(requests.fetchTrending)
      .then((r) => ({ items: r?.data?.results || [], type: null, seedTitle: '' }))
      .catch(() => ({ items: [] })),
    axios
      .get(requests.fetchTopRated)
      .then((r) => ({ items: r?.data?.results || [], type: 'movie', seedTitle: '' }))
      .catch(() => ({ items: [] })),
  ]

  if (secondSeed) {
    requestsList.push(
      axios
        .get(getMediaUrl(secondSeedType, secondSeed.id, 'recommendations'))
        .then((r) => ({
          items: r?.data?.results || [],
          type: secondSeedType,
          seedTitle: secondSeed.title || secondSeed.name,
        }))
        .catch(() => ({ items: [] }))
    )
  }

  if (topGenreIds.length > 0) {
    const genreParam = topGenreIds.join('|')
    requestsList.push(
      axios
        .get(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreParam}&sort_by=vote_average.desc&vote_count.gte=200`)
        .then((r) => ({ items: r?.data?.results || [], type: 'movie', seedTitle: '' }))
        .catch(() => ({ items: [] }))
    )
    if ((prelimProfile?.movieAffinity ?? 1) < 0.75) {
      requestsList.push(
        axios
          .get(`${BASE_URL}/discover/tv?api_key=${API_KEY}&with_genres=${genreParam}&sort_by=vote_average.desc&vote_count.gte=120`)
          .then((r) => ({ items: r?.data?.results || [], type: 'tv', seedTitle: '' }))
          .catch(() => ({ items: [] }))
      )
    }
  }

  const responses = await Promise.all(requestsList)
  const candidateMap = new Map()

  for (const batch of responses) {
    for (const rawItem of batch.items) {
      if (!rawItem?.id || !rawItem?.poster_path) continue
      const mediaType =
        rawItem.media_type || batch.type || (rawItem.first_air_date ? 'tv' : 'movie')
      if (mediaType === 'person') continue
      const normalized = { ...rawItem, media_type: mediaType }
      const key = itemKey(normalized)
      if (seenKeys.has(key)) continue

      const existing = candidateMap.get(key)
      candidateMap.set(key, {
        item: normalized,
        directSeedTitle: existing?.directSeedTitle || batch.seedTitle || '',
      })
    }
  }

  const candidates = Array.from(candidateMap.values())
  if (candidates.length === 0) {
    return { recommendations: [], tasteProfile: prelimProfile }
  }

  // Build unified TF-IDF corpus over seeds + candidates
  const allDocs = [
    ...weightedSeeds.map(({ item }) =>
      tokenize(`${item.title || item.name || ''} ${item.overview || ''}`)
    ),
    ...candidates.map(({ item }) =>
      tokenize(`${item.title || item.name || ''} ${item.overview || ''}`)
    ),
  ]

  const allTfIdf = buildTfIdfVectors(allDocs)
  const seedTfIdf = allTfIdf.slice(0, weightedSeeds.length)
  const candTfIdf = allTfIdf.slice(weightedSeeds.length)

  const tasteProfile = buildTasteProfile(weightedSeeds, seedTfIdf)

  const scored = candidates
    .map(({ item, directSeedTitle }, idx) => {
      const { mlMatchScore, mlReason, rawScore } = scoreCandidate(
        item,
        tasteProfile,
        candTfIdf[idx],
        directSeedTitle
      )
      return {
        rawScore,
        entry: {
          ...item,
          mlMatchScore,
          mlReason,
        },
      }
    })
    .sort((a, b) => b.rawScore - a.rawScore)
    .slice(0, 18)
    .map((wrapped) => wrapped.entry)

  return {
    recommendations: scored,
    tasteProfile,
  }
}

/**
 * Compute a quick single-item match score against the user's current history/watchlist
 * for display on MovieDetails.
 */
export const computeItemMatchForUser = (targetItem, watchlist = [], recentlyViewed = []) => {
  if (!targetItem?.id) return null
  const seeds = buildSeedList(watchlist, recentlyViewed).filter(
    ({ item }) => itemKey(item) !== itemKey(targetItem)
  )
  if (seeds.length === 0) return null

  const docs = [
    ...seeds.map(({ item }) => tokenize(`${item.title || item.name || ''} ${item.overview || ''}`)),
    tokenize(`${targetItem.title || targetItem.name || ''} ${targetItem.overview || ''}`),
  ]
  const vectors = buildTfIdfVectors(docs)
  const profile = buildTasteProfile(seeds, vectors.slice(0, seeds.length))
  return scoreCandidate(targetItem, profile, vectors[vectors.length - 1])
}
