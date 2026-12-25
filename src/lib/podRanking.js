const KEY = 'zambia_pod_seen'

function readSeen() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

// Jamais vus d'abord, puis selon les goûts (intérêts + favoris), avec une part de hasard
export function pickDesigns(pool, interests, favorites, count = 9) {
  const seen = readSeen()
  const score = (d) =>
    (seen.includes(d.id) ? 0 : 10) +
    (interests.includes(d.category) ? 3 : 0) +
    Math.min(3, favorites.filter((f) => f.category === d.category).length) +
    Math.random() * 2
  const picked = pool
    .map((d) => [score(d), d])
    .sort((a, b) => b[0] - a[0])
    .slice(0, count)
    .map(([, d]) => d)
  const ids = picked.map((d) => d.id)
  try {
    localStorage.setItem(KEY, JSON.stringify([...ids, ...seen.filter((id) => !ids.includes(id))].slice(0, 60)))
  } catch {}
  return picked
}
