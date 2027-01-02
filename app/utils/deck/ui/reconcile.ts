import type { DeckRunLike, DeckRuntime, PlayingCard } from "../types"
import { renderPlayingCard, renderProduct } from "./cards"

const reconcileTray = (
  trayEl: Element | null,
  countText: string,
  emptyHtml: string,
  itemsHtml: string
): void => {
  if (!trayEl) return
  const countEl = trayEl.querySelector(".tray-header span:last-child")
  if (countEl && countEl.textContent !== countText) countEl.textContent = countText
  const box = trayEl.querySelector(".tray-items")
  if (!box) return

  if (!itemsHtml) {
    if (!box.querySelector(".product") && box.innerHTML === emptyHtml) return
    box.innerHTML = emptyHtml
    return
  }

  const tpl = document.createElement("template")
  tpl.innerHTML = itemsHtml
  const nextNodes = [...tpl.content.children] as HTMLElement[]
  const existingByUid = new Map<string, HTMLElement>()

  for (const child of [...box.children] as HTMLElement[]) {
    const uid = child.dataset.uid
    if (uid) existingByUid.set(uid, child)
    else child.remove()
  }

  const keepUids = new Set<string>()
  nextNodes.forEach((fresh, idx) => {
    const uid = fresh.dataset.uid || ""
    keepUids.add(uid)
    const prev = uid ? existingByUid.get(uid) : undefined
    let node: HTMLElement = fresh

    if (prev) {
      const prevImg = prev.querySelector(".cover img")?.getAttribute("src")
      const nextImg = fresh.querySelector(".cover img")?.getAttribute("src")
      const sameVisual =
        prev.dataset.edition === fresh.dataset.edition &&
        prevImg === nextImg &&
        prev.querySelector(".j-stickers")?.innerHTML ===
          fresh.querySelector(".j-stickers")?.innerHTML

      if (sameVisual) {
        prev.className = fresh.className
        prev.style.cssText = fresh.style.cssText
        const prevTip = prev.querySelector(".tip")
        const nextTip = fresh.querySelector(".tip")
        if (prevTip && nextTip && prevTip.innerHTML !== nextTip.innerHTML) {
          prevTip.innerHTML = nextTip.innerHTML
        }
        const prevRail = prev.querySelector(".action-rail")
        const nextRail = fresh.querySelector(".action-rail")
        if (prevRail && nextRail && prevRail.innerHTML !== nextRail.innerHTML) {
          prevRail.innerHTML = nextRail.innerHTML
        }
        node = prev
      }
    }

    const currentAtIdx = box.children[idx]
    if (currentAtIdx !== node) {
      box.insertBefore(node, currentAtIdx || null)
    }
  })

  for (const [uid, el] of existingByUid) {
    if (!keepUids.has(uid)) el.remove()
  }
}

export const syncTopBarInPlace = (B: DeckRuntime, game: DeckRunLike, topBar: Element): void => {
  const L = B.text
  const trays = topBar.querySelectorAll(".tray")
  const jokerHtml = (game.jokers as DeckRunLike[])
    .map((j, i) => renderProduct(B, game, { ...j, type: "Joker" }, i, "owned"))
    .join("")
  const consHtml = (game.consumables as DeckRunLike[])
    .map((c, i) => renderProduct(B, game, c, i, "owned"))
    .join("")

  reconcileTray(
    trays[0] || null,
    `${game.jokers.length} / ${game.getJokerSlots()}`,
    `<span style="color:var(--muted);font-size:12px">${L.emptyJokers}</span>`,
    jokerHtml
  )
  reconcileTray(
    trays[1] || null,
    `${game.consumables.length} / ${game.getConsumableSlots()}`,
    `<span class="empty">${L.emptyCons}</span>`,
    consHtml
  )
}

export const syncPlayingStageInPlace = (
  B: DeckRuntime,
  game: DeckRunLike,
  stageEl: Element
): boolean => {
  const handCardsEl = stageEl.querySelector(".hand-cards")
  if (!handCardsEl) return false
  const L = B.text

  const existing = new Map<string, { card: HTMLElement; tip: HTMLElement | null }>()
  for (const card of [...handCardsEl.querySelectorAll<HTMLElement>(".p-card[data-uid]")]) {
    const uid = card.dataset.uid
    if (!uid) continue
    const next = card.nextElementSibling
    const tip = next?.classList.contains("tip") ? (next as HTMLElement) : null
    existing.set(uid, { card, tip })
  }

  const tpl = document.createElement("template")
  tpl.innerHTML = (game.hand as PlayingCard[])
    .map((c) => renderPlayingCard(B, game, c, true))
    .join("")

  const nextPairs: Array<{ uid: string; card: HTMLElement; tip: HTMLElement | null }> = []
  for (const el of [...tpl.content.children] as HTMLElement[]) {
    if (!el.classList.contains("p-card")) continue
    const uid = el.dataset.uid || ""
    const next = el.nextElementSibling
    const tip = next?.classList.contains("tip") ? (next as HTMLElement) : null
    nextPairs.push({ uid, card: el, tip })
  }

  const keepUids = new Set<string>()
  let cursor: ChildNode | null = handCardsEl.firstChild

  for (const { uid, card: fresh, tip: freshTip } of nextPairs) {
    keepUids.add(uid)
    const prev = existing.get(uid)
    let cardNode = fresh
    let tipNode = freshTip

    if (prev) {
      const sameVisual =
        prev.card.dataset.edition === fresh.dataset.edition &&
        prev.card.dataset.enh === fresh.dataset.enh &&
        prev.card.dataset.seal === fresh.dataset.seal &&
        prev.card.querySelector("img")?.getAttribute("src") ===
          fresh.querySelector("img")?.getAttribute("src")

      if (sameVisual) {
        prev.card.className = fresh.className
        prev.card.setAttribute("aria-pressed", fresh.getAttribute("aria-pressed") || "false")
        prev.card.setAttribute("aria-label", fresh.getAttribute("aria-label") || "")
        if (fresh.dataset.hasTip) prev.card.dataset.hasTip = fresh.dataset.hasTip
        else delete prev.card.dataset.hasTip
        cardNode = prev.card
        if (prev.tip && freshTip) {
          if (prev.tip.innerHTML !== freshTip.innerHTML) prev.tip.innerHTML = freshTip.innerHTML
          tipNode = prev.tip
        } else if (prev.tip && !freshTip) {
          prev.tip.remove()
        }
      } else {
        prev.tip?.remove()
      }
    }

    if (cursor !== cardNode) handCardsEl.insertBefore(cardNode, cursor)
    cursor = cardNode.nextSibling
    if (tipNode) {
      if (cursor !== tipNode) handCardsEl.insertBefore(tipNode, cursor)
      cursor = tipNode.nextSibling
    }
  }

  for (const [uid, { card, tip }] of existing) {
    if (!keepUids.has(uid)) {
      card.remove()
      tip?.remove()
    }
  }

  const selCount = game.selectedIds.length
  const selLabel = stageEl.querySelector(".hand-toolbar-left .score-label")
  if (selLabel) selLabel.textContent = `${L.selected}\u3000${selCount} / 5`
  const rankBtn = stageEl.querySelector('[data-act="sort-hand"][data-mode="rank"]')
  const suitBtn = stageEl.querySelector('[data-act="sort-hand"][data-mode="suit"]')
  rankBtn?.classList.toggle("active", game.sortMode === "rank")
  suitBtn?.classList.toggle("active", game.sortMode === "suit")
  const playBtn = stageEl.querySelector<HTMLButtonElement>('[data-act="play-hand"]')
  if (playBtn) {
    playBtn.disabled = selCount === 0 || game.handsLeft <= 0
    const kbd = playBtn.querySelector("kbd")?.outerHTML || ""
    playBtn.innerHTML = `${L.play} (${game.handsLeft}) ${kbd}`
  }
  const discBtn = stageEl.querySelector<HTMLButtonElement>('[data-act="discard-hand"]')
  if (discBtn) {
    discBtn.disabled = selCount === 0 || game.discardsLeft <= 0
    const kbd = discBtn.querySelector("kbd")?.outerHTML || ""
    discBtn.innerHTML = `${L.discard} (${game.discardsLeft}) ${kbd}`
  }
  return true
}
