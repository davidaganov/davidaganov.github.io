import { readStorageJson, writeStorageJson } from "./helpers"
import type {
  DeckMountEvents,
  DeckRecordData,
  DeckRunLike,
  DeckRuntime,
  LeaderboardPayload
} from "./types"

const RECORDS_KEY = "deck.records.v1"

const BLOCKED_INITIALS = new Set([
  "ASS",
  "BCH",
  "BLD",
  "BLY",
  "BUM",
  "COK",
  "CUM",
  "DIK",
  "DIE",
  "EBA",
  "EBL",
  "EBU",
  "FAG",
  "FAP",
  "FCK",
  "FUC",
  "FUK",
  "FUQ",
  "GAY",
  "GOV",
  "HOE",
  "HUE",
  "HUI",
  "HUY",
  "JEW",
  "JIZ",
  "JOP",
  "KIK",
  "KKK",
  "KYS",
  "LOH",
  "LOX",
  "NAH",
  "NAX",
  "NGR",
  "NIG",
  "NUT",
  "PDR",
  "PHK",
  "PID",
  "PIS",
  "POS",
  "SEX",
  "SLU",
  "SOB",
  "STF",
  "SUC",
  "SUK",
  "SYK",
  "TIT",
  "VAG",
  "WOP",
  "WTF",
  "XUI",
  "XUY",
  "XYI",
  "XYU",
  "ZAL"
])

export const sanitizeInitials = (raw: unknown): string =>
  String(raw || "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 3)

export const sanitizeSeed = (raw: unknown): string =>
  String(raw || "")
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 12)

export const isBlockedInitials = (initials: string): boolean =>
  BLOCKED_INITIALS.has(sanitizeInitials(initials))

const loadRecords = (): DeckRecordData => {
  const raw = readStorageJson<Partial<DeckRecordData> | null>(RECORDS_KEY, null)
  return {
    bestHand: Number(raw?.bestHand) || 0,
    wins: Number(raw?.wins) || 0,
    runs: Number(raw?.runs) || 0,
    seenJokers: Array.isArray(raw?.seenJokers) ? raw.seenJokers : [],
    lastInitials: sanitizeInitials(raw?.lastInitials || "")
  }
}

export default function records(B: DeckRuntime, events: Partial<DeckMountEvents> = {}): void {
  const data = loadRecords()
  const leaderboard = events.leaderboard || null

  const syncFromGame = (game: DeckRunLike, finished = false) => {
    let changed = false
    if (game.bestHandScore > data.bestHand) {
      data.bestHand = game.bestHandScore
      changed = true
    }
    const seen = new Set(data.seenJokers)
    for (const j of (game.jokers || []) as Array<{ key?: string }>) {
      if (j.key && !seen.has(j.key)) {
        seen.add(j.key)
        changed = true
      }
    }
    if (changed) data.seenJokers = [...seen]
    if (finished) {
      data.runs += 1
      if (game.state === "VICTORY") data.wins += 1
      changed = true
    }
    if (changed) writeStorageJson(RECORDS_KEY, data)
  }

  const setLastInitials = (initials: string) => {
    data.lastInitials = sanitizeInitials(initials)
    writeStorageJson(RECORDS_KEY, data)
  }

  const formatShare = (game: DeckRunLike): string => {
    const L = B.text
    const isWin = game.state === "VICTORY"
    const seed = String(game.rng?.seedStr || "")
    const anteLabel = `${isWin ? game.winAnte : game.ante}/${game.winAnte}`
    const jokers = ((game.jokers || []) as Array<{ key: string }>)
      .map((j) => B.DATA.JOKERS[j.key]?.name)
      .filter(Boolean)
      .slice(0, 5)
      .join(", ")
    const lines = [
      `${L.title} · ${isWin ? L.victory : L.loss} (${L.ante} ${anteLabel})`,
      `${L.best}: ${Number(game.bestHandScore).toLocaleString(B.locale)} · ${L.hands}: ${game.totalHandsPlayed}`
    ]
    if (jokers) lines.push(`${L.jokers}: ${jokers}`)
    if (seed) {
      const origin = typeof location !== "undefined" ? location.origin + location.pathname : ""
      const link = origin ? ` · ${origin}?seed=${encodeURIComponent(seed)}` : ""
      lines.push(`${L.seed}: ${seed}${link}`)
    }
    return lines.join("\n")
  }

  B.records = {
    get: () => data,
    syncFromGame,
    setLastInitials,
    sanitizeInitials,
    sanitizeSeed,
    isBlockedInitials,
    formatShare,
    hasLeaderboard: () => Boolean(leaderboard),
    fetchTop: () => (leaderboard ? leaderboard.fetchTop() : Promise.resolve([])),
    submit: (payload: LeaderboardPayload) =>
      leaderboard
        ? leaderboard.submit(payload)
        : Promise.resolve({ ok: false, error: "unavailable" })
  }
}
