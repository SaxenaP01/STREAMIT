const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when', 'where',
  'while', 'of', 'at', 'by', 'for', 'with', 'about', 'against', 'between',
  'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to',
  'from', 'up', 'down', 'in', 'out', 'on', 'off', 'over', 'under', 'again',
  'further', 'once', 'here', 'there', 'all', 'any', 'both', 'each', 'few',
  'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own',
  'same', 'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'don',
  'should', 'now', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'he', 'she',
  'it', 'its', 'they', 'them', 'their', 'this', 'that', 'these', 'those',
  'who', 'whom', 'which', 'what', 'whose', 'his', 'her', 'him', 'you', 'your',
  'we', 'our', 'i', 'me', 'my', 'as', 'until', 'also', 'one', 'two', 'three',
  'new', 'old', 'man', 'woman', 'life', 'world', 'story', 'film', 'movie',
  'series', 'show', 'must', 'find', 'finds', 'get', 'gets', 'make', 'makes',
  'take', 'takes', 'set', 'become', 'becomes', 'young', 'way', 'back', 'even',
])

/**
 * Tokenize text into normalized stems/terms, filtering out stopwords.
 */
export const tokenize = (text = '') => {
  if (!text) return []
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((token) => {
      if (token.length > 4 && token.endsWith('ing')) return token.slice(0, -3)
      if (token.length > 4 && token.endsWith('ies')) return `${token.slice(0, -3)}y`
      if (token.length > 3 && token.endsWith('ed')) return token.slice(0, -2)
      if (token.length > 3 && token.endsWith('es')) return token.slice(0, -2)
      if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) {
        return token.slice(0, -1)
      }
      return token
    })
    .filter((token) => token.length >= 3 && !STOPWORDS.has(token))
}

/**
 * Build TF-IDF sparse vectors (Map<term, weight>) across a corpus of token arrays.
 */
export const buildTfIdfVectors = (docsTokens) => {
  const docCount = docsTokens.length || 1
  const df = new Map()

  for (const tokens of docsTokens) {
    const unique = new Set(tokens)
    for (const term of unique) {
      df.set(term, (df.get(term) || 0) + 1)
    }
  }

  return docsTokens.map((tokens) => {
    const tf = new Map()
    for (const term of tokens) {
      tf.set(term, (tf.get(term) || 0) + 1)
    }
    const len = tokens.length || 1
    const vec = new Map()
    for (const [term, count] of tf.entries()) {
      const idf = Math.log((docCount + 1) / ((df.get(term) || 0) + 1)) + 1
      vec.set(term, (count / len) * idf)
    }
    return vec
  })
}

/**
 * Cosine similarity between two sparse vectors stored as Maps.
 */
export const cosineSimilarityMap = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.size === 0 || vecB.size === 0) return 0
  let dot = 0
  let normA = 0
  let normB = 0

  for (const val of vecA.values()) normA += val * val
  for (const val of vecB.values()) normB += val * val
  if (normA === 0 || normB === 0) return 0

  const [smaller, larger] = vecA.size <= vecB.size ? [vecA, vecB] : [vecB, vecA]
  for (const [key, val] of smaller.entries()) {
    const other = larger.get(key)
    if (other) dot += val * other
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

/**
 * Merge weighted sparse vectors into a single normalized centroid vector.
 */
export const buildWeightedCentroid = (weightedVectors) => {
  const centroid = new Map()
  let totalWeight = 0

  for (const { vector, weight } of weightedVectors) {
    if (!vector || weight <= 0) continue
    totalWeight += weight
    for (const [key, val] of vector.entries()) {
      centroid.set(key, (centroid.get(key) || 0) + val * weight)
    }
  }

  if (totalWeight > 0) {
    for (const [key, val] of centroid.entries()) {
      centroid.set(key, val / totalWeight)
    }
  }
  return centroid
}
