import { createHmac, timingSafeEqual } from "node:crypto"

export const GITHUB_OWNER = "davidaganov"
const CHALLENGE_TTL_MS = 20 * 60 * 1000
const REPO_CACHE_TTL_MS = 10 * 60 * 1000
const MAX_BASELINE_PAGES = 5

export interface EligibleRepo {
  fullName: string
  name: string
  url: string
  description: string
  stars: number
}

interface GithubRepoItem {
  full_name: string
  name: string
  html_url: string
  description: string | null
  stargazers_count: number
  private: boolean
  archived: boolean
  fork: boolean
  disabled?: boolean
}

interface GithubStargazerEntry {
  starred_at: string
  user?: { login?: string }
}

export interface StarChallengePayload {
  repo: string
  createdAt: number
  baseline: string[]
  baselineStars?: number
}

let cachedRepos: { items: EligibleRepo[]; expiresAt: number } | null = null

export const getGithubHeaders = (token: string, starTimestamps = false): Record<string, string> => {
  const headers: Record<string, string> = {
    Accept: starTimestamps ? "application/vnd.github.star+json" : "application/vnd.github+json",
    "User-Agent": "Nuxt-Portfolio"
  }
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

export const getSigningSecret = (token: string): string =>
  token ? `deck-star:${token}` : "deck-star:local-dev-secret"

export const hashLogin = (login: string, secret: string): string =>
  createHmac("sha256", secret).update(login.trim().toLowerCase()).digest("hex").slice(0, 10)

export const fetchEligibleRepos = async (token: string): Promise<EligibleRepo[]> => {
  if (cachedRepos && Date.now() < cachedRepos.expiresAt) return cachedRepos.items

  const fetchBatch = async (page: number, authToken: string) =>
    $fetch<GithubRepoItem[]>(`https://api.github.com/users/${GITHUB_OWNER}/repos`, {
      headers: getGithubHeaders(authToken),
      query: { type: "owner", per_page: 100, page, sort: "updated" }
    })

  const collected: EligibleRepo[] = []
  let activeToken = token

  for (let page = 1; page <= 3; page++) {
    let batch: GithubRepoItem[]
    try {
      batch = await fetchBatch(page, activeToken)
    } catch {
      if (!activeToken) throw new Error("Failed to fetch repositories")
      activeToken = ""
      batch = await fetchBatch(page, "")
    }
    if (!Array.isArray(batch) || batch.length === 0) break
    for (const r of batch) {
      if (r.private || r.archived || r.fork || r.disabled) continue
      collected.push({
        fullName: r.full_name,
        name: r.name,
        url: r.html_url,
        description: r.description || "",
        stars: r.stargazers_count ?? 0
      })
    }
    if (batch.length < 100) break
  }

  cachedRepos = { items: collected, expiresAt: Date.now() + REPO_CACHE_TTL_MS }
  return collected
}

export const fetchRepoStarCount = async (repo: string, token: string): Promise<number> => {
  const read = (authToken: string) =>
    $fetch<{ stargazers_count?: number }>(`https://api.github.com/repos/${repo}`, {
      headers: getGithubHeaders(authToken),
      query: { _: Date.now() }
    })
  try {
    const data = await read(token)
    return data.stargazers_count ?? 0
  } catch {
    if (!token) throw new Error("Failed to fetch repo star count")
    const data = await read("")
    return data.stargazers_count ?? 0
  }
}

export const fetchBaselineHashes = async (
  repo: string,
  starsCount: number,
  token: string,
  secret: string
): Promise<string[]> => {
  if (starsCount <= 0) return []
  const totalPages = Math.max(1, Math.ceil(starsCount / 100))
  const startPage = Math.max(1, totalPages - MAX_BASELINE_PAGES + 1)
  const headers = getGithubHeaders(token)
  const hashes = new Set<string>()

  const pages = Array.from({ length: totalPages - startPage + 1 }, (_, i) => startPage + i)
  const results = await Promise.all(
    pages.map((page) =>
      $fetch<Array<{ login?: string }>>(`https://api.github.com/repos/${repo}/stargazers`, {
        headers,
        query: { per_page: 100, page, _: Date.now() }
      }).catch(() => [])
    )
  )

  for (const list of results) {
    for (const user of list) {
      if (user?.login) hashes.add(hashLogin(user.login, secret))
    }
  }
  return [...hashes]
}

export const signChallenge = (payload: StarChallengePayload, secret: string): string => {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url")
  const sig = createHmac("sha256", secret).update(encoded).digest("base64url")
  return `${encoded}.${sig}`
}

export const parseChallengeToken = (
  token: string,
  secret: string
): { ok: true; payload: StarChallengePayload } | { ok: false; reason: "invalid" | "expired" } => {
  const [encoded, sig] = token.split(".")
  if (!encoded || !sig) return { ok: false, reason: "invalid" }

  const expected = createHmac("sha256", secret).update(encoded).digest("base64url")
  const a = Buffer.from(sig, "utf8")
  const b = Buffer.from(expected, "utf8")
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false, reason: "invalid" }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as StarChallengePayload
    if (
      !payload?.repo ||
      typeof payload.createdAt !== "number" ||
      !Array.isArray(payload.baseline)
    ) {
      return { ok: false, reason: "invalid" }
    }
    if (Date.now() - payload.createdAt > CHALLENGE_TTL_MS) return { ok: false, reason: "expired" }
    return { ok: true, payload }
  } catch {
    return { ok: false, reason: "invalid" }
  }
}

export const verifyNewStar = async (
  payload: StarChallengePayload,
  token: string,
  secret: string
): Promise<
  { ok: true; repo: string } | { ok: false; reason: "not_found" | "restarred" | "error" }
> => {
  let starsCount: number
  try {
    starsCount = await fetchRepoStarCount(payload.repo, token)
  } catch {
    return { ok: false, reason: "error" }
  }
  if (starsCount <= 0) return { ok: false, reason: "not_found" }

  const lastPage = Math.max(1, Math.ceil(starsCount / 100))
  const headers = getGithubHeaders(token, true)
  const pagesToCheck = lastPage > 1 ? [lastPage, lastPage - 1] : [1]
  const baseline = new Set(payload.baseline)
  const cutoff = payload.createdAt - 5000

  let sawRecent = false
  let stargazersReadable = false

  for (const page of pagesToCheck) {
    let entries: GithubStargazerEntry[]
    try {
      entries = await $fetch<GithubStargazerEntry[]>(
        `https://api.github.com/repos/${payload.repo}/stargazers`,
        {
          headers,
          query: { per_page: 100, page, _: Date.now() }
        }
      )
    } catch {
      break
    }
    if (!Array.isArray(entries)) continue
    stargazersReadable = true

    for (const entry of entries) {
      const login = entry.user?.login
      if (!login || !entry.starred_at) continue
      const starredAt = Date.parse(entry.starred_at)
      if (!Number.isFinite(starredAt) || starredAt < cutoff) continue
      sawRecent = true
      if (!baseline.has(hashLogin(login, secret))) {
        return { ok: true, repo: payload.repo }
      }
    }
    if (entries.length >= 10) break
  }

  if (!stargazersReadable) {
    const prevStars =
      typeof payload.baselineStars === "number" ? payload.baselineStars : payload.baseline.length
    if (starsCount > prevStars) return { ok: true, repo: payload.repo }
    return { ok: false, reason: "not_found" }
  }

  return { ok: false, reason: sawRecent ? "restarred" : "not_found" }
}
