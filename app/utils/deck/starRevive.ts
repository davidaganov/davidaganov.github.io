import { readStorageJson, writeStorageJson } from "./helpers"

const CLAIMS_KEY = "pocket.starClaims.v1"

export interface StarChallenge {
  token: string
  repo: string
  name: string
  url: string
  description: string
  stars: number
}

export interface StarVerifyResult {
  ok: boolean
  reason?: "not_found" | "restarred" | "invalid" | "expired" | "error"
  repo?: string
}

export const getClaimedRepos = (): string[] => {
  const raw = readStorageJson<unknown>(CLAIMS_KEY, [])
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : []
}

export const markRepoClaimed = (repo: string): void => {
  const list = getClaimedRepos()
  if (!list.includes(repo)) {
    list.push(repo)
    writeStorageJson(CLAIMS_KEY, list)
  }
}

export const requestStarChallenge = async (extraExclude: string[] = []): Promise<StarChallenge> => {
  const exclude = [...new Set([...getClaimedRepos(), ...extraExclude])]
  const res = await fetch("/api/deck/star-challenge", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ exclude })
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return (await res.json()) as StarChallenge
}

export const verifyStarChallenge = async (token: string): Promise<StarVerifyResult> => {
  try {
    const res = await fetch("/api/deck/star-verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token })
    })
    if (!res.ok) return { ok: false, reason: "error" }
    return (await res.json()) as StarVerifyResult
  } catch {
    return { ok: false, reason: "error" }
  }
}
