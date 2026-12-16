const TMDB_THUMB_BASE = 'https://image.tmdb.org/t/p/w92'
const aestheticCache = new Map()

const toHex = ([r, g, b]) =>
  `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`

const rgbDistSq = (a, b) => {
  const dr = a[0] - b[0]
  const dg = a[1] - b[1]
  const db = a[2] - b[2]
  // Perceptually weighted Euclidean RGB distance
  return 2 * dr * dr + 4 * dg * dg + 3 * db * db
}

const rgbToHslStats = (r, g, b) => {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const lum = (max + min) / 2
  const diff = max - min
  const sat = diff === 0 ? 0 : diff / (1 - Math.abs(2 * lum - 1) || 1)
  return { sat, lum }
}

/**
 * Deterministic K-Means++ initialization + clustering for dominant palette extraction.
 */
const kMeansCluster = (pixels, k = 5, maxIter = 10) => {
  if (!pixels || pixels.length === 0) return []
  const count = Math.min(k, pixels.length)

  // Deterministic spread initialization: pick brightest midtone, then farthest pixels
  const centroids = [pixels[Math.floor(pixels.length / 2)].slice()]
  while (centroids.length < count) {
    let bestPixel = pixels[0]
    let bestDist = -1
    for (let i = 0; i < pixels.length; i += 3) {
      let minD = Infinity
      for (const c of centroids) {
        const d = rgbDistSq(pixels[i], c)
        if (d < minD) minD = d
      }
      if (minD > bestDist) {
        bestDist = minD
        bestPixel = pixels[i]
      }
    }
    centroids.push(bestPixel.slice())
  }

  const assignments = new Array(pixels.length).fill(0)
  for (let iter = 0; iter < maxIter; iter++) {
    let changed = false
    const sums = Array.from({ length: count }, () => [0, 0, 0, 0])

    for (let i = 0; i < pixels.length; i++) {
      let bestIdx = 0
      let bestD = Infinity
      for (let c = 0; c < count; c++) {
        const d = rgbDistSq(pixels[i], centroids[c])
        if (d < bestD) {
          bestD = d
          bestIdx = c
        }
      }
      if (assignments[i] !== bestIdx) {
        assignments[i] = bestIdx
        changed = true
      }
      sums[bestIdx][0] += pixels[i][0]
      sums[bestIdx][1] += pixels[i][1]
      sums[bestIdx][2] += pixels[i][2]
      sums[bestIdx][3] += 1
    }

    for (let c = 0; c < count; c++) {
      if (sums[c][3] > 0) {
        centroids[c] = [
          Math.round(sums[c][0] / sums[c][3]),
          Math.round(sums[c][1] / sums[c][3]),
          Math.round(sums[c][2] / sums[c][3]),
        ]
      }
    }
    if (!changed) break
  }

  const counts = new Array(count).fill(0)
  for (const idx of assignments) counts[idx] += 1

  return centroids
    .map((rgb, idx) => ({
      rgb,
      hex: toHex(rgb),
      weight: counts[idx] / pixels.length,
    }))
    .filter((c) => c.weight > 0)
    .sort((a, b) => b.weight - a.weight)
}

const classifyMoodTags = ({ avgSat, avgLum, warmth, contrast }) => {
  const tags = []
  if (avgSat < 0.16) tags.push('Monochrome')
  else if (avgSat > 0.45) tags.push('Vibrant Palette')

  if (avgLum < 0.34) tags.push('Dark Noir')
  else if (avgLum > 0.62) tags.push('Bright & Airy')

  if (warmth > 0.08) tags.push('Warm Tones')
  else if (warmth < -0.06) tags.push('Cool Atmospheric')

  if (contrast > 0.22) tags.push('High Contrast')
  if (tags.length === 0) tags.push('Balanced Cinematic')
  return tags.slice(0, 3)
}

const loadImagePixels = (posterPath) =>
  new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const w = 36
        const h = 54
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) {
          resolve(null)
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        const data = ctx.getImageData(0, 0, w, h).data
        const allPixels = []
        const midtonePixels = []

        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 128) continue
          const rgb = [data[i], data[i + 1], data[i + 2]]
          allPixels.push(rgb)
          const sum = rgb[0] + rgb[1] + rgb[2]
          if (sum > 36 && sum < 725) {
            midtonePixels.push(rgb)
          }
        }
        resolve(midtonePixels.length >= 60 ? midtonePixels : allPixels)
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = `${TMDB_THUMB_BASE}${posterPath}`
  })

/**
 * Extract 5 dominant colors via K-Means clustering and visual aesthetic metrics.
 */
export const extractPosterAesthetic = async (posterPath) => {
  if (!posterPath) return null
  if (aestheticCache.has(posterPath)) {
    return aestheticCache.get(posterPath)
  }

  const pixels = await loadImagePixels(posterPath)
  if (!pixels || pixels.length === 0) {
    return null
  }

  const palette = kMeansCluster(pixels, 5, 10)
  let rSum = 0
  let gSum = 0
  let bSum = 0
  let satSum = 0
  let lumSum = 0
  const lums = []

  for (const [r, g, b] of pixels) {
    rSum += r
    gSum += g
    bSum += b
    const { sat, lum } = rgbToHslStats(r, g, b)
    satSum += sat
    lumSum += lum
    lums.push(lum)
  }

  const n = pixels.length
  const avgR = rSum / n
  const avgG = gSum / n
  const avgB = bSum / n
  const avgSat = satSum / n
  const avgLum = lumSum / n
  const warmth = (avgR - avgB) / 255
  const variance = lums.reduce((acc, l) => acc + (l - avgLum) * (l - avgLum), 0) / n
  const contrast = Math.sqrt(variance)

  const featureVector = [
    avgR / 255,
    avgG / 255,
    avgB / 255,
    avgSat,
    avgLum,
    warmth + 0.5,
    contrast,
    ...(palette[0]?.rgb.map((v) => v / 255) || [0.5, 0.5, 0.5]),
    ...(palette[1]?.rgb.map((v) => v / 255) || [0.5, 0.5, 0.5]),
  ]

  const result = {
    palette,
    moodTags: classifyMoodTags({ avgSat, avgLum, warmth, contrast }),
    featureVector,
  }

  aestheticCache.set(posterPath, result)
  return result
}

const visualSimilarityScore = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0
  let distSq = 0
  for (let i = 0; i < vecA.length; i++) {
    const d = vecA[i] - vecB[i]
    distSq += d * d
  }
  const rmse = Math.sqrt(distSq / vecA.length)
  return Math.max(0, 1 - rmse * 1.9)
}

/**
 * Find visually similar movie posters by clustering candidate posters and ranking
 * perceptual color/luminance/saturation similarity.
 */
export const findVisuallySimilarPosters = async (
  targetId,
  targetAesthetic,
  candidates = []
) => {
  if (!targetAesthetic?.featureVector || candidates.length === 0) return []

  const uniqueCandidates = []
  const seen = new Set([String(targetId)])
  for (const item of candidates) {
    if (!item?.id || !item?.poster_path) continue
    const key = String(item.id)
    if (seen.has(key)) continue
    seen.add(key)
    uniqueCandidates.push(item)
    if (uniqueCandidates.length >= 16) break
  }

  const results = []
  const batchSize = 6
  for (let i = 0; i < uniqueCandidates.length; i += batchSize) {
    const chunk = uniqueCandidates.slice(i, i + batchSize)
    const analyzed = await Promise.all(
      chunk.map(async (item) => {
        const aesthetic = await extractPosterAesthetic(item.poster_path)
        if (!aesthetic) return null
        const sim = visualSimilarityScore(targetAesthetic.featureVector, aesthetic.featureVector)
        const colorMatchPct = Math.min(98, Math.max(64, Math.round(60 + sim * 38)))
        return {
          sim,
          entry: {
            ...item,
            colorMatchPct,
            posterPalette: aesthetic.palette.slice(0, 4),
          },
        }
      })
    )
    analyzed.forEach((wrapped) => {
      if (wrapped) results.push(wrapped)
    })
  }

  return results
    .sort((a, b) => b.sim - a.sim)
    .slice(0, 6)
    .map((wrapped) => wrapped.entry)
}
