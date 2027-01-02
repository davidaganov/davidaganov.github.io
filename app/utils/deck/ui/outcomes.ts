import { escHtml } from "../helpers"
import { lucideIcon } from "../icons"
import type { DeckRunLike, DeckRuntime } from "../types"
import type { ScreenState } from "./screens"

const rewardLabel = (B: DeckRuntime, row: DeckRunLike): string => {
  const L = B.text
  if (row.type === "blind")
    return `${B.cards[row.key]?.name} (${row.wonRound ? L.victory : B.cards.j_mr_bones?.name})`
  if (row.type === "unusedHands" || row.type === "unusedDiscards")
    return `${L[row.type]} (${row.count} × $${row.amount / row.count})`
  if (row.type === "joker") return `${B.cards.j_joker?.name}: ${B.cards[row.key]?.name}`
  if (row.type === "tag") return B.cards[row.key]?.name || L.reward
  if (row.type === "interest") return `${L.interest} ($${row.rate} ${L.perFive} $${row.cap})`
  return L.reward
}

export const renderCashOut = (B: DeckRuntime, game: DeckRunLike): string => {
  const L = B.text
  const d = game.cashOutData
  return `
    <div class="cashout-box">
      <div class="cashout-head">
        <h2>${L.cleared}</h2>
        <span class="cashout-badge">+$${d.total}</span>
      </div>
      <div class="cashout-rows">
        ${d.rows
          .map(
            (r: DeckRunLike, i: number) =>
              `<div class="cashout-row" style="--i:${i}"><span>${escHtml(rewardLabel(B, r))}</span><strong class="val-gold">+$${r.amount}</strong></div>`
          )
          .join("")}
      </div>
      <div class="cashout-total"><span>${L.total}</span><span>+$${d.total}</span></div>
      <button class="btn-buy cashout-cta" data-act="cash-out">${L.collect} +$${d.total}</button>
    </div>
  `
}

const renderStarRevive = (B: DeckRuntime, game: DeckRunLike, st: ScreenState): string => {
  if (game.state !== "GAME_OVER" || game.revivedThisBlind) return ""
  const L = B.text
  const { revive } = st
  if (revive.status === "idle") {
    return `<div class="revive-box">
      <button class="btn-gold btn-ico revive-cta" data-act="revive-start">${lucideIcon("star", 14)} ${L.reviveCta}</button>
    </div>`
  }
  if (revive.status === "loading") {
    return `<div class="revive-box is-open"><div class="revive-msg">${L.reviveChecking}</div></div>`
  }
  const ch = revive.challenge
  if (!ch) {
    return `<div class="revive-box is-open">
      <div class="revive-msg is-warn">${L.reviveError}</div>
      <button class="btn-xs" data-act="revive-start">${L.reviveOther}</button>
    </div>`
  }
  const msg =
    revive.status === "not_found"
      ? L.reviveNotFound
      : revive.status === "restarred"
        ? L.reviveRestarred
        : revive.status === "error"
          ? L.reviveError
          : ""
  return `<div class="revive-box is-open">
    <div class="revive-head">
      <strong class="revive-repo">${escHtml(ch.name)}</strong>
      <span class="revive-desc">${L.reviveDesc}</span>
    </div>
    <div class="revive-actions">
      <a class="revive-link btn-gold btn-ico" href="${escHtml(ch.url)}" target="_blank" rel="noopener noreferrer" data-act="revive-open">
        ${lucideIcon("star", 13)} ${L.reviveOpen} ${lucideIcon("external-link", 12)}
      </a>
      <button class="btn-green btn-ico" data-act="revive-check" ${revive.status === "checking" ? "disabled" : ""}>
        ${lucideIcon("refresh-cw", 13)} ${revive.status === "checking" ? L.reviveChecking : L.reviveCheck}
      </button>
      ${revive.status === "restarred" ? `<button class="btn-xs" data-act="revive-other">${L.reviveOther}</button>` : ""}
    </div>
    ${msg ? `<div class="revive-msg ${revive.status === "restarred" || revive.status === "error" ? "is-warn" : ""}">${msg}</div>` : ""}
  </div>`
}

export const renderEndScreen = (B: DeckRuntime, game: DeckRunLike, st: ScreenState): string => {
  const L = B.text
  const isWin = game.state === "VICTORY"
  const seed = String(game.rng?.seedStr || "")
  const canSubmit =
    B.records?.hasLeaderboard() && game.bestHandScore > 0 && st.submittedRunSeed !== seed
  const savedInitials = B.records?.get().lastInitials || ""
  return `
    <div class="end-screen ${isWin ? "is-win" : "is-loss"}">
      <div class="end-hero"><h2>${isWin ? L.win : L.loss}</h2><p class="end-sub">${isWin ? L.winSub : L.lossSub}</p></div>
      <div class="end-stats">
        <div class="end-stat"><span>${L.best}</span><strong class="val-gold">${Number(game.bestHandScore).toLocaleString(B.locale)}</strong></div>
        <div class="end-stat"><span>${L.ante} / ${L.round}</span><strong>${isWin ? game.winAnte : game.ante} / ${game.round}</strong></div>
        <div class="end-stat"><span>${L.frequent}</span><strong>${escHtml(B.handName(game.mostPlayedHand()))}</strong></div>
        <div class="end-stat"><span>${L.seed}</span><strong>${escHtml(seed)}</strong></div>
      </div>
      ${renderStarRevive(B, game, st)}
      ${
        canSubmit
          ? `<div class="arcade-form">
              <input class="initials-input" type="text" maxlength="3" autocomplete="off" spellcheck="false" value="${escHtml(savedInitials)}" placeholder="AAA" aria-label="${L.initialsHint}" data-initials-input>
              <button class="btn-gold" data-act="submit-score" ${st.submittingScore ? "disabled" : ""}>${L.submitScore}</button>
            </div>`
          : st.submittedRunSeed === seed
            ? `<div class="score-label ico-inline" style="color:var(--green)">${lucideIcon("check", 13)} ${L.submitted}</div>`
            : ""
      }
      <div class="end-actions">
        ${isWin ? `<button class="btn-green" data-act="continue-endless">${L.endless}</button>` : ""}
        <button class="btn-primary" data-act="replay">${L.again}</button>
        <button data-act="to-start">${L.search}</button>
      </div>
      <div class="end-secondary">
        <button class="btn-xs btn-ico" data-act="share-run">${lucideIcon("share-2", 13)} ${L.share}</button>
        <button class="btn-xs btn-ico" data-act="open-modal" data-modal="records">${lucideIcon("trophy", 13)} ${L.records}</button>
      </div>
    </div>
  `
}
