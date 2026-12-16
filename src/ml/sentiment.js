const LEXICON = {
  // Strong positive
  masterpiece: 3.2, superb: 2.9, extraordinary: 2.9, phenomenal: 3.0,
  brilliant: 2.8, breathtaking: 2.9, magnificent: 2.8, outstanding: 2.7,
  fantastic: 2.6, amazing: 2.5, awesome: 2.5, wonderful: 2.5,
  incredible: 2.6, unforgettable: 2.6, perfection: 3.0, perfect: 2.8,
  captivating: 2.4, mesmerizing: 2.5, thrilling: 2.3, heartwarming: 2.4,
  genius: 2.7, stellar: 2.6, triumphant: 2.5, flawless: 2.9,
  // Moderate positive
  great: 2.1, excellent: 2.4, loved: 2.2, love: 2.0, enjoy: 1.7,
  enjoyed: 1.8, enjoyable: 1.8, entertaining: 1.8, fun: 1.6,
  good: 1.5, solid: 1.4, impressive: 1.9, engaging: 1.8,
  compelling: 1.9, charming: 1.7, clever: 1.7, smart: 1.6,
  beautiful: 1.9, gorgeous: 2.0, cinematic: 1.5, atmospheric: 1.4,
  moving: 1.8, emotional: 1.3, touching: 1.8, powerful: 1.9,
  riveting: 2.2, gripping: 2.1, suspenseful: 1.7, hilarious: 2.2,
  funny: 1.6, witty: 1.7, refreshing: 1.7, recommend: 1.8,
  recommended: 1.9, worth: 1.3, rewatch: 1.6, best: 2.1,
  favorite: 2.0, favourite: 2.0, strong: 1.4, tight: 1.3,
  layered: 1.4, nuanced: 1.5, iconic: 1.9, memorable: 1.7,
  // Mild positive
  nice: 1.1, decent: 0.9, fine: 0.7, like: 1.0, liked: 1.1,
  cool: 1.1, interesting: 1.1, intriguing: 1.3, watchable: 0.8,
  // Mild negative
  slow: -1.0, uneven: -1.1, cliché: -1.4, cliche: -1.4, cliched: -1.4,
  predictable: -1.4, forgettable: -1.6, mediocre: -1.5, average: -0.6,
  underwhelming: -1.7, weak: -1.6, flat: -1.4, dragged: -1.5,
  confusing: -1.3, messy: -1.5, rushed: -1.4, shallow: -1.5,
  cheesy: -1.3, corny: -1.3, repetitive: -1.4,
  // Moderate to strong negative
  bad: -1.9, boring: -2.3, bored: -2.1, dull: -2.0, tedious: -2.2,
  terrible: -2.7, awful: -2.7, horrible: -2.8, atrocious: -3.0,
  disaster: -2.8, trash: -2.8, garbage: -2.9, waste: -2.4,
  wasted: -2.2, disappointing: -2.2, disappointed: -2.1, disappointment: -2.3,
  poor: -1.9, poorly: -1.9, worst: -2.9, hate: -2.5, hated: -2.5,
  unwatchable: -2.9, painful: -2.3, cringe: -2.0, cringey: -2.0,
  ridiculous: -1.7, absurd: -1.4, nonsense: -2.0, pointless: -2.1,
  overrated: -1.9, annoying: -1.8, irritating: -1.8, lifeless: -2.0,
  wooden: -1.8, contrived: -1.7, incoherent: -2.1, lazy: -1.8,
  sucked: -2.6, sucks: -2.5, flop: -2.2, fail: -1.9, failed: -1.9,
}

const NEGATIONS = new Set([
  'not', 'never', 'no', 'none', 'neither', 'nowhere', 'nothing',
  'hardly', 'barely', 'scarcely', 'without', 'cannot', 'cant',
  'dont', 'doesnt', 'didnt', 'wasnt', 'werent', 'isnt', 'arent',
  'wont', 'wouldnt', 'couldnt', 'shouldnt', 'havent', 'hasnt',
])

const BOOSTERS = {
  very: 1.35, extremely: 1.5, incredibly: 1.5, absolutely: 1.45,
  truly: 1.35, really: 1.3, super: 1.3, completely: 1.4,
  totally: 1.35, utterly: 1.45, deeply: 1.35, highly: 1.35,
  so: 1.25, quite: 1.15,
  slightly: 0.65, somewhat: 0.7, kinda: 0.7, bit: 0.7, little: 0.75,
}

const CONTRAST_WORDS = new Set(['but', 'however', 'although', 'though', 'yet', 'despite'])

const FILM_THEMES = {
  acting: ['acting', 'actor', 'actors', 'actress', 'performance', 'performances', 'cast', 'casting', 'chemistry'],
  story: ['story', 'plot', 'narrative', 'storyline', 'premise', 'screenplay', 'script', 'writing'],
  visuals: ['visual', 'visuals', 'cinematography', 'cgi', 'effects', 'vfx', 'shots', 'photography', 'aesthetic'],
  pacing: ['pacing', 'pace', 'slow', 'dragged', 'rushed', 'runtime', 'length'],
  soundtrack: ['soundtrack', 'music', 'score', 'audio', 'sound', 'songs'],
  direction: ['director', 'direction', 'directing', 'filmmaking', 'editing'],
  ending: ['ending', 'finale', 'climax', 'twist', 'conclusion'],
  characters: ['character', 'characters', 'protagonist', 'villain', 'hero', 'dialogue'],
  emotion: ['emotional', 'heart', 'moving', 'tearjerker', 'touching', 'feel'],
  suspense: ['suspense', 'tension', 'thrilling', 'mystery', 'thriller', 'scary', 'horror'],
  humor: ['funny', 'humor', 'humour', 'comedy', 'laugh', 'hilarious', 'jokes', 'witty'],
  action: ['action', 'fight', 'fights', 'stunts', 'battle', 'chase'],
}

const THEME_LABELS = {
  acting: 'Acting & Cast',
  story: 'Story & Script',
  visuals: 'Visuals & Cinematography',
  pacing: 'Pacing',
  soundtrack: 'Soundtrack',
  direction: 'Direction',
  ending: 'Ending & Twists',
  characters: 'Characters',
  emotion: 'Emotional Impact',
  suspense: 'Suspense',
  humor: 'Humor',
  action: 'Action',
}

const cleanTokens = (text = '') =>
  String(text)
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s!?]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)

/**
 * VADER-inspired sentiment analyzer with negation windows, intensifiers,
 * and contrastive clause weighting ("but/however").
 */
export const analyzeReviewSentiment = (review) => {
  const content = review?.content || ''
  const clauses = content.split(/\b(?:but|however|although|though|yet)\b/i)

  let totalValence = 0
  let matchedLexiconCount = 0

  clauses.forEach((clause, clauseIdx) => {
    const tokens = cleanTokens(clause)
    const clauseWeight = clauses.length > 1 && clauseIdx === clauses.length - 1 ? 1.4 : 1.0

    for (let i = 0; i < tokens.length; i++) {
      const rawToken = tokens[i].replace(/[!?]+$/, '')
      const baseScore = LEXICON[rawToken]
      if (baseScore === undefined) continue

      matchedLexiconCount += 1
      let valence = baseScore

      // Check up to 3 previous tokens for negation or intensifier
      let negated = false
      let boost = 1.0
      for (let lookback = 1; lookback <= 3 && i - lookback >= 0; lookback++) {
        const prev = tokens[i - lookback].replace(/[!?]+$/, '')
        if (CONTRAST_WORDS.has(prev)) break
        if (NEGATIONS.has(prev)) {
          negated = true
        } else if (BOOSTERS[prev]) {
          boost *= BOOSTERS[prev]
        }
      }

      if (tokens[i].includes('!')) boost *= 1.12
      valence *= boost
      if (negated) valence *= -0.74

      totalValence += valence * clauseWeight
    }
  })

  // Normalize compound score to [-1, 1]
  const compound =
    totalValence === 0
      ? 0
      : totalValence / Math.sqrt(totalValence * totalValence + 15)

  // If author supplied an explicit TMDB rating and text had weak signal, gently incorporate it
  const explicitRating = review?.author_details?.rating
  let finalScore = compound
  if (typeof explicitRating === 'number' && matchedLexiconCount < 3) {
    const ratingNorm = (explicitRating - 5.5) / 4.5
    finalScore = 0.65 * compound + 0.35 * Math.max(-1, Math.min(1, ratingNorm))
  }

  let label = 'Mixed'
  if (finalScore >= 0.16) label = 'Positive'
  else if (finalScore <= -0.16) label = 'Negative'

  const confidence = Math.min(97, Math.max(52, Math.round(52 + Math.abs(finalScore) * 45)))

  // Detect themes mentioned in this review
  const allTokens = new Set(cleanTokens(content).map((t) => t.replace(/[!?]+$/, '')))
  const themes = []
  for (const [themeKey, keywords] of Object.entries(FILM_THEMES)) {
    if (keywords.some((kw) => allTokens.has(kw))) {
      themes.push(themeKey)
    }
  }

  return {
    label,
    score: finalScore,
    confidence,
    themes,
  }
}

/**
 * Summarize sentiment distribution and top discussed themes across all reviews.
 */
export const summarizeReviewsSentiment = (reviews = []) => {
  const analyzed = (reviews || []).map((review) => ({
    review,
    sentiment: analyzeReviewSentiment(review),
  }))

  const total = analyzed.length
  if (total === 0) {
    return {
      analyzed: [],
      counts: { Positive: 0, Mixed: 0, Negative: 0 },
      percentages: { Positive: 0, Mixed: 0, Negative: 0 },
      verdict: 'No Reviews',
      themes: [],
    }
  }

  const counts = { Positive: 0, Mixed: 0, Negative: 0 }
  const themeStats = new Map()
  let scoreSum = 0

  for (const { sentiment } of analyzed) {
    counts[sentiment.label] += 1
    scoreSum += sentiment.score
    for (const theme of sentiment.themes) {
      const prev = themeStats.get(theme) || { count: 0, scoreSum: 0 }
      themeStats.set(theme, {
        count: prev.count + 1,
        scoreSum: prev.scoreSum + sentiment.score,
      })
    }
  }

  const positivePct = Math.round((counts.Positive / total) * 100)
  const negativePct = Math.round((counts.Negative / total) * 100)
  const mixedPct = Math.max(0, 100 - positivePct - negativePct)

  const avgScore = scoreSum / total
  let verdict = 'Mixed Reception'
  if (positivePct >= 75 && avgScore >= 0.32) verdict = 'Overwhelmingly Positive'
  else if (positivePct >= 55 && avgScore >= 0.14) verdict = 'Mostly Positive'
  else if (negativePct >= 55 && avgScore <= -0.14) verdict = 'Mostly Negative'

  const themes = Array.from(themeStats.entries())
    .map(([key, stat]) => {
      const avg = stat.scoreSum / stat.count
      return {
        key,
        label: THEME_LABELS[key] || key,
        count: stat.count,
        polarity: avg >= 0.12 ? 'positive' : avg <= -0.12 ? 'negative' : 'mixed',
      }
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)

  return {
    analyzed,
    counts,
    percentages: { Positive: positivePct, Mixed: mixedPct, Negative: negativePct },
    verdict,
    themes,
  }
}
