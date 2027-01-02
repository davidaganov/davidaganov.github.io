import type { DeckBonus } from "@app/composables/usePocket"
import { escHtml } from "../helpers"
import { lucideIcon } from "../icons"
import type { StarChallenge } from "../starRevive"
import type { DeckRunLike, DeckRuntime, PlayingCard } from "../types"
import { renderPlayingCard, renderProduct } from "./cards"
import { renderCashOut, renderEndScreen } from "./outcomes"

export interface ReviveState {
  status: "idle" | "loading" | "ready" | "checking" | "not_found" | "restarred" | "error"
  challenge: StarChallenge | null
  openedLink: boolean
}

export interface ScreenState {
  pendingSeed: string
  submittedRunSeed: string | null
  submittingScore: boolean
  hasStage3d: boolean
  bonuses: DeckBonus[]
  revive: ReviveState
}

const deckButton = (B: DeckRuntime, game: DeckRunLike) =>
  `<button class="deck-access" data-act="open-modal" data-modal="deck">${B.text.deck} (${game.deck.length})</button>`

export const renderStartScreen = (B: DeckRuntime, st: ScreenState): string => {
  const L = B.text
  const bonusList = st.bonuses.length
    ? `<div class="bonus-summary">
        <div class="score-label">${L.bonuses} (${st.bonuses.length})</div>
        <div class="tags-strip">${st.bonuses.map((b) => `<span class="tag-chip">${escHtml(B.locale === "ru" ? b.labelRu : b.labelEn)}</span>`).join("")}</div>
      </div>`
    : ""
  return `
    <div class="welcome">
      <div class="${st.hasStage3d ? "emblem-3d" : "emblem"}" data-box-stage>${B.portrait(1)}</div>
      <h1>${L.first}</h1>
      <p>${L.intro}</p>
      ${bonusList}
      <div class="seed-row">
        <input class="seed-input" type="text" maxlength="12" autocomplete="off" spellcheck="false" value="${escHtml(st.pendingSeed)}" placeholder="${L.seedPlaceholder}" aria-label="${L.seed}" data-seed-input>
      </div>
      <div class="welcome-actions">
        <button class="btn-primary big" data-act="start-run">${L.start}</button>
        <button class="big btn-ico" data-act="open-modal" data-modal="records">${lucideIcon("trophy", 15)} ${L.records}</button>
      </div>
    </div>
  `
}

export const renderSidebar = (B: DeckRuntime, game: DeckRunLike): string => {
  const L = B.text
  const blind = B.DATA.BLINDS[game.currentBlind?.key]
  const isPlaying = game.state === "PLAYING"
  const preview = isPlaying ? game.previewSelectedHand() : null
  const pct =
    isPlaying && game.blindTarget > 0
      ? Math.min(100, Math.floor((game.roundChips / game.blindTarget) * 100))
      : 0

  return `
    <aside class="sidebar">
      <div class="blind-box ${blind?.boss ? "boss" : ""}">
        ${
          blind && isPlaying
            ? `<div class="blind-compact">
                <span>${L.goal}: <strong>${Number(game.blindTarget).toLocaleString(B.locale)}</strong></span>
                <span class="val-gold">$${blind.dollars}</span>
              </div>`
            : `<div class="blind-name">${escHtml(B.DATA.DECKS[game.deckKey].name)}</div>`
        }
      </div>
      <div class="score-box">
        <div class="score-label">${L.score}</div>
        <div class="score-val">${Number(game.roundChips).toLocaleString(B.locale)}</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="hand-preview">
        <div class="hand-preview-name">${preview ? `${escHtml(B.handName(preview.displayName))} ${L.level}${preview.level}` : L.choose}</div>
        <div class="chips-mult-row">
          <div class="pill-chips">${preview ? preview.chips : 0}</div>
          <div class="pill-x">×</div>
          <div class="pill-mult">${preview ? preview.mult : 0}</div>
        </div>
      </div>
      <div class="sidebar-btns">
        <button data-act="open-modal" data-modal="deck">${L.deck} (${isPlaying ? `${game.drawPile.length}/` : ""}${game.deck.length})</button>
        <button class="speed-btn" data-act="cycle-speed" aria-label="${L.speed}">${B.speed?.get() ?? 1}×</button>
        <button data-act="open-modal" data-modal="hands">${L.handsInfo}</button>
      </div>
      <button class="seed-pill" data-act="copy-seed" title="${L.seed}">${L.seed}: <strong>${escHtml(game.rng?.seedStr || "")}</strong></button>
      <div class="stat-grid">
        <div class="stat-cell"><div class="lbl">${L.hands}</div><div class="val val-blue">${isPlaying ? game.handsLeft : game.getMaxHands()}</div></div>
        <div class="stat-cell"><div class="lbl">${L.discards}</div><div class="val val-red">${isPlaying ? game.discardsLeft : game.getMaxDiscards()}</div></div>
        <div class="stat-cell" style="grid-column:span 2"><div class="lbl">${L.money}</div><div class="val val-gold">$${game.dollars}</div></div>
        <div class="stat-cell"><div class="lbl">${L.ante}</div><div class="val">${game.won ? game.ante - 1 : game.ante} / ${game.winAnte}</div></div>
        <div class="stat-cell"><div class="lbl">${L.round}</div><div class="val">${game.round}</div></div>
      </div>
      ${
        game.tags.length > 0
          ? `<div>
              <div class="score-label" style="margin-bottom:4px">${L.tags} (${game.tags.length})</div>
              <div class="tags-strip">${game.tags.map((t: { key: string }) => `<span class="tag-chip" title="${escHtml(B.DATA.TAGS[t.key].desc)}">${escHtml(B.DATA.TAGS[t.key].name)}</span>`).join("")}</div>
            </div>`
          : ""
      }
      <div style="margin-top:auto">
        <button style="width:100%" data-act="to-start">${L.newRun}</button>
      </div>
    </aside>
  `
}

export const renderTopBar = (B: DeckRuntime, game: DeckRunLike): string => {
  const L = B.text
  return `
    <div class="top-bar">
      <div class="tray">
        <div class="tray-header"><span>${L.jokers}</span><span>${game.jokers.length} / ${game.getJokerSlots()}</span></div>
        <div class="tray-items">
          ${game.jokers.length === 0 ? `<span style="color:var(--muted);font-size:12px">${L.emptyJokers}</span>` : game.jokers.map((j: DeckRunLike, i: number) => renderProduct(B, game, { ...j, type: "Joker" }, i, "owned")).join("")}
        </div>
      </div>
      <div class="tray">
        <div class="tray-header"><span>${L.cons}</span><span>${game.consumables.length} / ${game.getConsumableSlots()}</span></div>
        <div class="tray-items">
          ${game.consumables.length === 0 ? `<span class="empty">${L.emptyCons}</span>` : game.consumables.map((c: DeckRunLike, i: number) => renderProduct(B, game, c, i, "owned")).join("")}
        </div>
      </div>
    </div>
  `
}

const renderBlindSelect = (B: DeckRuntime, game: DeckRunLike): string => {
  const L = B.text
  const canRerollBoss =
    game.usedVouchers.v_retcon || (game.usedVouchers.v_directors_cut && !game.bossRerolledThisAnte)
  const canAffordBossReroll = Number(game.dollars) - 10 >= game.getBankruptLimit()
  return `
    <div class="blind-select-head">
      <h2>${L.selectBlind} · ${L.ante} ${game.ante}</h2>
      ${canRerollBoss ? `<button class="btn-gold" data-act="reroll-boss" ${canAffordBossReroll ? "" : "disabled"}>${L.rerollBoss} ($10)</button>` : ""}
    </div>
    <div class="blind-select-grid">
      ${(["Small", "Big", "Boss"] as const)
        .map((t) => {
          const st = game.blindStates[t]
          const bKey = game.blindChoices[t]
          const b = B.DATA.BLINDS[bKey]
          const target = Number(game.getBlindTarget(bKey))
          const reward = t === "Small" && game.modifiers.noSmallBlindReward ? 0 : b.dollars
          const tagDef = t !== "Boss" && game.blindTags[t] ? B.DATA.TAGS[game.blindTags[t]] : null
          const active = st === "Select"
          const done = st === "Defeated" || st === "Skipped"
          const coins = reward > 0 ? "$".repeat(Math.min(reward, 8)) + "+" : "$0"
          return `
          <div class="blind-col ${t.toLowerCase()} ${active ? "active" : ""} ${done ? "done" : ""}">
            ${active ? `<button class="btn-buy blind-go" data-act="select-blind" data-type="${t}">${L.select}</button>` : `<div class="blind-status">${L.states[st]}</div>`}
            <div class="blind-goal-card">
              <div class="score-label">${L.minimum}</div>
              <div class="blind-goal-num">${target.toLocaleString(B.locale)}</div>
              <div class="blind-reward">${L.reward}: <span>${coins}</span></div>
            </div>
            ${b.boss && active ? `<p class="blind-boss-rule">${escHtml(b.desc)}</p>` : ""}
            ${
              active && tagDef
                ? `<div class="skip-box">
                    <button class="skip-btn" data-act="skip-blind" data-type="${t}">${L.skip}</button>
                    <span class="tag-pill" tabindex="0" aria-label="${escHtml(tagDef.name)}">${escHtml(tagDef.name)}</span>
                    <div class="tip" popover="manual" role="tooltip"><strong class="tip-title">${escHtml(tagDef.name)}</strong><div class="tip-box">${escHtml(tagDef.desc)}</div></div>
                  </div>`
                : t === "Boss" && active
                  ? `<div class="boss-badge">${L.ante} ${game.ante} / ${game.winAnte}</div>`
                  : ""
            }
          </div>`
        })
        .join("")}
    </div>
  `
}

const renderPlayingStage = (B: DeckRuntime, game: DeckRunLike): string => {
  const L = B.text
  const selCount = game.selectedIds.length
  const blind = B.DATA.BLINDS[game.currentBlind?.key]
  const bossPill = blind?.boss
    ? `<span class="boss-pill ${game.blindDisabled ? "disabled" : ""}" tabindex="0">${escHtml(blind.name)}</span>
       <div class="tip" popover="manual" role="tooltip"><strong class="tip-title">${escHtml(blind.name)}</strong><div class="tip-box">${game.blindDisabled ? `<span class="ico-inline">${lucideIcon("ban", 13)} ${L.disabled}</span>` : escHtml(blind.desc)}</div></div>`
    : ""
  return `
    <div class="hand-area">
      <div class="hand-toolbar">
        <div class="hand-toolbar-left">
          ${bossPill}
          <div class="score-label">${L.selected}\u3000${selCount} / 5</div>
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn-xs ${game.sortMode === "rank" ? "active" : ""}" data-act="sort-hand" data-mode="rank">${L.rank} <kbd>R</kbd></button>
          <button class="btn-xs ${game.sortMode === "suit" ? "active" : ""}" data-act="sort-hand" data-mode="suit">${L.suit} <kbd>S</kbd></button>
        </div>
      </div>
      <div class="hand-cards">${(game.hand as PlayingCard[]).map((c) => renderPlayingCard(B, game, c, true)).join("")}</div>
      <div class="hand-controls">
        <button class="btn-primary" style="padding:10px 20px;font-size:14px" data-act="play-hand" ${selCount === 0 || game.handsLeft <= 0 ? "disabled" : ""}>${L.play} (${game.handsLeft}) <kbd>${lucideIcon("corner-down-left", 11)}</kbd></button>
        <button class="btn-danger" style="padding:10px 20px;font-size:14px" data-act="discard-hand" ${selCount === 0 || game.discardsLeft <= 0 ? "disabled" : ""}>${L.discard} (${game.discardsLeft}) <kbd>D</kbd></button>
      </div>
    </div>
  `
}

const renderShop = (B: DeckRuntime, game: DeckRunLike): string => {
  const L = B.text
  const shelf = (list: DeckRunLike[], type?: string) =>
    list.length
      ? list.map((it, i) => renderProduct(B, game, type ? { ...it, type } : it, i)).join("")
      : `<span class="empty">${L.sold}</span>`
  const canRerollShop =
    game.freeRerolls > 0 ||
    Number(game.dollars) - Number(game.rerollCost) >= game.getBankruptLimit()
  return `<div class="market">
    <div class="counter"><h2>${L.shop}</h2>${deckButton(B, game)}
      <button class="btn-primary" data-act="exit-shop">${L.next}</button>
      <button data-act="reroll-shop" ${canRerollShop ? "" : "disabled"}>${L.reroll} <b>$${game.rerollCost}</b></button>
      ${game.discountPercent ? `<small>${L.discount} ${game.discountPercent}%</small>` : ""}
    </div>
    <section class="stock"><h3>${L.cards}</h3>${shelf(game.shop.cards)}</section>
    <section class="stock"><h3>${L.voucher} · ${L.ante} ${game.ante}</h3>${shelf(game.shop.vouchers, "Voucher")}</section>
    <section class="stock"><h3>${L.boosters}</h3>${shelf(game.shop.boosters, "Booster")}</section>
  </div>`
}

export const renderPackOverlay = (B: DeckRuntime, game: DeckRunLike): string => {
  const L = B.text
  const p = game.activePack
  if (!p) return ""
  return `
    <div class="pack-overlay" data-kind="${escHtml(p.kind)}">
      <div class="modal pack-modal" role="dialog" aria-label="${escHtml(B.cards[p.boosterKey]?.name)}">
        <div class="pack-modal-head">
          <h2>${escHtml(B.cards[p.boosterKey]?.name)}</h2>
          <div class="score-label">${L.remaining}: <strong>${p.remaining}</strong> ${L.of} ${p.items.length}</div>
        </div>
        ${
          game.packTempHand
            ? `<div class="pack-hand">
                <div class="score-label">${L.targets} (${L.selected}: ${game.selectedIds.length})</div>
                <div class="hand-cards">${(game.hand as PlayingCard[]).map((c) => renderPlayingCard(B, game, c, true)).join("")}</div>
              </div>`
            : ""
        }
        <div class="pack-items">${p.items.map((it: DeckRunLike, i: number) => renderProduct(B, game, it, i, "pack")).join("")}</div>
        <div class="pack-modal-foot">${deckButton(B, game)}<button class="btn-danger" data-act="skip-pack">${L.skip}</button></div>
      </div>
    </div>
  `
}

export const renderStage = (B: DeckRuntime, game: DeckRunLike, st: ScreenState): string => {
  if (game.state === "BLIND_SELECT") return renderBlindSelect(B, game)
  if (game.state === "PLAYING") return renderPlayingStage(B, game)
  if (game.state === "CASH_OUT") return renderCashOut(B, game)
  if (game.state === "SHOP") return renderShop(B, game)
  if (game.state === "PACK")
    return game.packReturnState === "SHOP" ? renderShop(B, game) : renderBlindSelect(B, game)
  if (game.state === "VICTORY" || game.state === "GAME_OVER") return renderEndScreen(B, game, st)
  return ""
}
