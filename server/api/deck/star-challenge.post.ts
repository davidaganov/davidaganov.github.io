import {
  fetchBaselineHashes,
  fetchEligibleRepos,
  fetchRepoStarCount,
  getSigningSecret,
  signChallenge
} from "../../utils/githubStarRevive"

export default defineEventHandler(async (event) => {
  const body =
    (await readBody<{ exclude?: string[] }>(event).catch(() => ({}) as { exclude?: string[] })) ||
    {}
  const exclude = new Set(
    Array.isArray(body.exclude)
      ? body.exclude.filter((x: unknown): x is string => typeof x === "string")
      : []
  )

  const config = useRuntimeConfig()
  const githubToken = String(config.githubToken || "")
  const secret = getSigningSecret(githubToken)

  const repos = await fetchEligibleRepos(githubToken)
  if (repos.length === 0) {
    throw createError({ statusCode: 503, message: "No eligible repositories found" })
  }

  const freshPool = repos.filter((r) => !exclude.has(r.fullName))
  const pool = freshPool.length > 0 ? freshPool : repos
  const picked = pool[Math.floor(Math.random() * pool.length)]!

  const currentStars = await fetchRepoStarCount(picked.fullName, githubToken).catch(
    () => picked.stars
  )
  const baseline = await fetchBaselineHashes(picked.fullName, currentStars, githubToken, secret)
  const token = signChallenge(
    { repo: picked.fullName, createdAt: Date.now(), baseline, baselineStars: currentStars },
    secret
  )

  return {
    token,
    repo: picked.fullName,
    name: picked.name,
    url: picked.url,
    description: picked.description,
    stars: currentStars
  }
})
