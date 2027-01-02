import { getSigningSecret, parseChallengeToken, verifyNewStar } from "../../utils/githubStarRevive"

export default defineEventHandler(async (event) => {
  const body =
    (await readBody<{ token?: string }>(event).catch(() => ({}) as { token?: string })) || {}
  const rawToken = typeof body.token === "string" ? body.token : ""
  if (!rawToken) return { ok: false, reason: "invalid" }

  const config = useRuntimeConfig()
  const githubToken = String(config.githubToken || "")
  const secret = getSigningSecret(githubToken)

  const parsed = parseChallengeToken(rawToken, secret)
  if (!parsed.ok) return { ok: false, reason: parsed.reason }

  try {
    return await verifyNewStar(parsed.payload, githubToken, secret)
  } catch {
    return { ok: false, reason: "error" }
  }
})
