import { escHtml, isReducedMotion } from "../helpers"
import type { DeckRunLike, DeckRuntime, DeckStage3d } from "../types"

const DESTRUCTIVE_KEYS = new Set(["c_hanged_man", "c_immolate"])

const mountRitualOverlay = (
  surface: ShadowRoot,
  kindClass: string,
  markup: string,
  durationMs = 1180
): void => {
  if (isReducedMotion()) return
  surface.querySelector(".ritual-overlay")?.remove()
  const el = document.createElement("div")
  el.className = `ritual-overlay ${kindClass}`
  el.innerHTML = `<div class="ritual-stage">${markup}</div>`
  surface.append(el)
  setTimeout(() => el.remove(), durationMs)
}

const flipAffectedCards = (surface: ShadowRoot, uids: number[], glowColor: string): void => {
  if (isReducedMotion() || uids.length === 0) return
  uids.forEach((uid, i) => {
    const card = surface.querySelector<HTMLElement>(`.p-card[data-uid="${uid}"]`)
    if (!card) return
    card.animate(
      [
        { transform: "perspective(600px) rotateY(0deg) scale(1)" },
        {
          transform: "perspective(600px) rotateY(90deg) scale(1.08)",
          filter: `drop-shadow(0 0 14px ${glowColor}) brightness(1.35)`,
          offset: 0.42
        },
        {
          transform: "perspective(600px) rotateY(0deg) scale(1.03)",
          filter: `drop-shadow(0 0 10px ${glowColor})`,
          offset: 0.78
        },
        { transform: "perspective(600px) rotateY(0deg) scale(1)" }
      ],
      { duration: 480, delay: i * 55, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    )
  })
}

export const playConsumableRitual = (
  B: DeckRuntime,
  surface: ShadowRoot,
  item: DeckRunLike,
  game: DeckRunLike,
  affectedIds: number[],
  stage3d: DeckStage3d | null
): void => {
  if (!item || isReducedMotion()) return
  const key = String(item.key || "")
  const L = B.text
  const spriteUrl = B.shopSpriteUrl(item.type, key)

  if (item.type === "Planet") {
    const pDef = B.DATA.PLANETS[key]
    const handKey = pDef?.config?.hand_type
    const hand = handKey ? game.hands[handKey] : null
    const handLabel = handKey ? B.handName(handKey) : B.cards[key]?.name || ""
    const prevLv = Math.max(1, (hand?.level || 1) - 1)
    const pills = hand
      ? `<div class="ritual-pills">
           <b class="r-chips">${hand.chips}</b>
           <span class="r-x">×</span>
           <b class="r-mult">${hand.mult}</b>
         </div>`
      : ""
    stage3d?.playBurn(surface, spriteUrl, 0x4d9be6)
    mountRitualOverlay(
      surface,
      "is-planet has-3d",
      `<div class="ritual-title">${escHtml(handLabel)}</div>
       <div class="ritual-sub">${L.level}${prevLv} → ${L.level}${hand?.level || 1} (+${hand?.lChips || 0} / +${hand?.lMult || 0})</div>
       ${pills}`,
      1250
    )
    B.sound?.play("chip", { rate: 1.15 })
    return
  }

  const isSpectral = item.type === "Spectral"
  const glow = isSpectral ? "#30e1b9" : "#a884f3"
  const lightColor = isSpectral ? 0x30e1b9 : 0xa884f3

  stage3d?.playBurn(surface, spriteUrl, DESTRUCTIVE_KEYS.has(key) ? 0xff8c2b : lightColor)

  if (affectedIds.length > 0 && !DESTRUCTIVE_KEYS.has(key)) {
    flipAffectedCards(surface, affectedIds, glow)
  }

  mountRitualOverlay(
    surface,
    `${isSpectral ? "is-spectral" : "is-tarot"} has-3d`,
    `<div class="ritual-title">${escHtml(B.cards[key]?.name || "")}</div>`,
    1050
  )
}

export const playVoucherRitual = (
  B: DeckRuntime,
  surface: ShadowRoot,
  voucherKey: string,
  stage3d: DeckStage3d | null
): void => {
  if (!voucherKey || isReducedMotion()) return
  stage3d?.playBurn(surface, B.shopSpriteUrl("Voucher", voucherKey), 0xf9c22b)
  mountRitualOverlay(
    surface,
    "is-voucher has-3d",
    `<div class="ritual-title">${escHtml(B.cards[voucherKey]?.name || "")}</div>
     <div class="ritual-sub">${escHtml(B.text.voucher)}</div>`,
    1100
  )
}
