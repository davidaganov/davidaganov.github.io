import { escHtml } from "../helpers"
import { lucideIcon } from "../icons"
import type { DeckRunLike, DeckRuntime, LeaderboardRow, PlayingCard } from "../types"
import { formatItemDesc, renderPlayingCard } from "./cards"

const SUIT_SYM: Record<string, string> = { Spades: "♠", Hearts: "♥", Clubs: "♣", Diamonds: "♦" }

const HAND_EXAMPLES: Record<string, Array<[string, string]>> = {
  "Flush Five": [
    ["A", "♠"],
    ["A", "♠"],
    ["A", "♠"],
    ["A", "♠"],
    ["A", "♠"]
  ],
  "Flush House": [
    ["A", "♥"],
    ["A", "♥"],
    ["A", "♥"],
    ["K", "♥"],
    ["K", "♥"]
  ],
  "Five of a Kind": [
    ["A", "♠"],
    ["A", "♥"],
    ["A", "♣"],
    ["A", "♦"],
    ["A", "♠"]
  ],
  "Straight Flush": [
    ["A", "♠"],
    ["K", "♠"],
    ["Q", "♠"],
    ["J", "♠"],
    ["10", "♠"]
  ],
  "Four of a Kind": [
    ["Q", "♠"],
    ["Q", "♥"],
    ["Q", "♣"],
    ["Q", "♦"]
  ],
  "Full House": [
    ["K", "♥"],
    ["K", "♦"],
    ["K", "♣"],
    ["9", "♠"],
    ["9", "♥"]
  ],
  Flush: [
    ["A", "♦"],
    ["J", "♦"],
    ["8", "♦"],
    ["5", "♦"],
    ["2", "♦"]
  ],
  Straight: [
    ["10", "♠"],
    ["9", "♥"],
    ["8", "♣"],
    ["7", "♦"],
    ["6", "♠"]
  ],
  "Three of a Kind": [
    ["J", "♠"],
    ["J", "♥"],
    ["J", "♦"]
  ],
  "Two Pair": [
    ["10", "♥"],
    ["10", "♣"],
    ["4", "♠"],
    ["4", "♦"]
  ],
  Pair: [
    ["8", "♠"],
    ["8", "♥"]
  ],
  "High Card": [["A", "♠"]]
}

export interface BoardState {
  loading: boolean
  error: boolean
  rows: LeaderboardRow[] | null
}

export const renderBoardMarkup = (B: DeckRuntime, boardState: BoardState): string => {
  const L = B.text
  if (!B.records?.hasLeaderboard()) return ""
  if (boardState.loading && !boardState.rows)
    return `<div class="lb-status">${L.boardLoading}</div>`
  if (boardState.error) return `<div class="lb-status is-error">${L.boardError}</div>`
  if (!boardState.rows || boardState.rows.length === 0)
    return `<div class="lb-empty">
      <div class="lb-empty-icon">${lucideIcon("trophy", 28)}</div>
      <div class="lb-empty-title">${L.boardEmpty}</div>
      <div class="lb-empty-hint">${L.boardHint}</div>
    </div>`
  return `<div class="lb-table">${boardState.rows
    .map((row, idx) => {
      const medal = idx === 0 ? "rank-1" : idx === 1 ? "rank-2" : idx === 2 ? "rank-3" : ""
      return `<div class="lb-row ${idx < 3 ? `top ${medal}` : ""}">
        <span class="lb-rank">#${idx + 1}</span>
        <strong class="lb-tag">${escHtml(row.initials)}</strong>
        <span class="lb-score">${Number(row.best_hand).toLocaleString(B.locale)}</span>
        <span class="lb-ante">${L.ante} ${row.ante}${row.won ? ` <span class="lb-win-ico">${lucideIcon("trophy", 12)}</span>` : ""}</span>
        <span class="lb-seed">${escHtml(row.seed)}</span>
      </div>`
    })
    .join("")}</div>`
}

const renderHandsModal = (B: DeckRuntime, game: DeckRunLike): string => {
  const L = B.text
  const list = (B.DATA.POKER_HANDS as DeckRunLike[]).filter((def) => {
    const h = game.hands[def.key]
    return h && (h.visible || h.played > 0 || h.level > 1)
  })
  const rows = list
    .map((def) => {
      const h = game.hands[def.key]
      const example = (HAND_EXAMPLES[def.key] || [])
        .map(
          ([r, s]) =>
            `<span class="mini-card ${s === "♥" || s === "♦" ? "red" : ""}">${r}${s}</span>`
        )
        .join("")
      return `<div class="hand-row ${h.level > 1 ? "leveled" : ""}">
        <span class="hand-lv">${L.level}${h.level}</span>
        <div class="hand-meta">
          <strong>${escHtml(B.handName(def.key))}</strong>
          <div class="mini-example" aria-hidden="true">${example}</div>
        </div>
        <div class="hand-score-pills">
          <span class="pill-chips">${h.chips}</span>
          <span class="pill-x">×</span>
          <span class="pill-mult">${h.mult}</span>
          <small class="hand-step">+${h.lChips} / +${h.lMult} ${L.perLevel}</small>
        </div>
        <span class="hand-played" title="${L.played}">#${h.played}</span>
      </div>`
    })
    .join("")
  return `
    <div class="modal-backdrop" data-act="close-modal">
      <div class="modal hands-view" role="dialog">
        <div class="modal-header">
          <div>
            <h3 style="margin:0">${L.handsInfo}</h3>
            <div class="score-label">${L.best}: <strong>${Number(game.bestHandScore).toLocaleString(B.locale)}</strong> · ${L.played}: <strong>${game.totalHandsPlayed}</strong></div>
          </div>
          <button class="btn-ico" data-act="close-modal">${lucideIcon("x", 14)} ${L.close}</button>
        </div>
        <div class="modal-body"><div class="hands-list">${rows}</div></div>
      </div>
    </div>
  `
}

const renderRecordsModal = (B: DeckRuntime, boardState: BoardState): string => {
  const L = B.text
  const rec = B.records?.get() || { bestHand: 0, wins: 0, runs: 0, seenJokers: [] }
  const totalJokers = Object.keys(B.DATA.JOKERS).length
  const jokerPct =
    totalJokers > 0 ? Math.min(100, Math.round((rec.seenJokers.length / totalJokers) * 100)) : 0
  return `
    <div class="modal-backdrop" data-act="close-modal">
      <div class="modal hands-view records-modal" role="dialog">
        <div class="modal-header">
          <h3 class="modal-title">${lucideIcon("trophy", 18)} ${L.records}</h3>
          <button class="btn-ico" data-act="close-modal">${lucideIcon("x", 14)} ${L.close}</button>
        </div>
        <div class="modal-body">
          <div class="records-stats">
            <div class="stat-cell rec-stat rec-gold">
              <div class="lbl">${lucideIcon("crown", 12)} ${L.yourBest}</div>
              <div class="val val-gold">${rec.bestHand.toLocaleString(B.locale)}</div>
            </div>
            <div class="stat-cell rec-stat rec-blue">
              <div class="lbl">${lucideIcon("swords", 12)} ${L.winsRuns}</div>
              <div class="val val-blue">${rec.wins} / ${rec.runs}</div>
            </div>
            <div class="stat-cell rec-stat rec-purple">
              <div class="lbl">${lucideIcon("sparkles", 12)} ${L.discoveredJokers}</div>
              <div class="val">${rec.seenJokers.length} / ${totalJokers}</div>
              <div class="records-progress"><div class="records-progress-fill" style="width:${jokerPct}%"></div></div>
            </div>
          </div>
          ${B.records?.hasLeaderboard() ? `<h4 class="lb-heading">${lucideIcon("award", 14)} ${L.leaderboard}</h4><div data-lb-slot>${renderBoardMarkup(B, boardState)}</div>` : ""}
        </div>
      </div>
    </div>
  `
}

export const renderModal = (
  B: DeckRuntime,
  game: DeckRunLike,
  openModal: string | null,
  deckTab: string,
  boardState: BoardState
): string => {
  if (!openModal) return ""
  if (openModal === "hands") return renderHandsModal(B, game)
  if (openModal === "records") return renderRecordsModal(B, boardState)

  const L = B.text
  const playing = game.state === "PLAYING"
  const showRemaining = playing && deckTab === "remaining"
  const remaining = new Set((game.drawPile as PlayingCard[]).map((c) => c.uid))
  const activePool = (showRemaining ? game.drawPile : game.deck) as PlayingCard[]

  const rows = Object.entries({ ...SUIT_SYM, Stone: "◆" })
    .map(([suit, mark]) => {
      const cards = (game.deck as PlayingCard[])
        .filter((c) => (c.enhancement === "m_stone" ? "Stone" : c.suit) === suit)
        .sort((a, b) => b.rankId - a.rankId)
      if (!cards.length) return ""
      const count = showRemaining ? cards.filter((c) => remaining.has(c.uid)).length : cards.length
      return `<div class="suit-line"><strong class="suit-${suit}">${mark}<small>${count}</small></strong><div class="fan">${cards
        .map(
          (c, i) =>
            `<div class="leaf ${showRemaining && !remaining.has(c.uid) ? "spent" : ""}" style="--i:${i};--angle:${Math.max(-3.5, Math.min(3.5, (i - (cards.length - 1) / 2) * 1.1))}deg" tabindex="0" title="${escHtml(formatItemDesc(B, game, { type: "PlayingCard", card: c }))}">${renderPlayingCard(B, game, { ...c, faceDown: false }, false)}</div>`
        )
        .join("")}</div></div>`
    })
    .join("")

  const ranks = (B.DATA.RANKS as Array<{ id: number; rank: string }>)
    .slice()
    .sort((a, b) => b.id - a.id)
    .map((r) => {
      const n = activePool.filter((c) => c.rankId === r.id && c.enhancement !== "m_stone").length
      return `<div class="${n ? "" : "zero"}">${L.rankShort[r.rank] || r.rank}<b>${n}</b></div>`
    })
    .join("")

  const tabs = playing
    ? `<div class="deck-tabs">
        <button class="${showRemaining ? "btn-primary" : ""}" data-act="deck-tab" data-tab="remaining">${L.remainingTab} (${remaining.size})</button>
        <button class="${!showRemaining ? "btn-primary" : ""}" data-act="deck-tab" data-tab="full">${L.full} (${game.deck.length})</button>
      </div>`
    : `<h3 style="margin:0">${L.full} · ${game.deck.length}</h3>`

  return `
    <div class="modal-backdrop" data-act="close-modal">
      <div class="modal deck-view" role="dialog">
        <div class="modal-header">${tabs}<button class="btn-ico" data-act="close-modal">${lucideIcon("x", 14)} ${L.close}</button></div>
        <div class="modal-body"><div class="catalog"><aside><div class="rank-list">${ranks}</div></aside><div class="suits">${rows}</div></div></div>
      </div>
    </div>
  `
}
