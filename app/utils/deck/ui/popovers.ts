import { clamp, isReducedMotion } from "../helpers"
import type { DeckRuntime } from "../types"

export const createUiPopovers = (B: DeckRuntime, surface: ShadowRoot) => {
  let currentTip: HTMLElement | null = null
  let currentRail: HTMLElement | null = null
  let pickedProduct: HTMLElement | null = null

  const dismissTip = () => {
    currentTip?.hidePopover()
    currentTip = null
  }

  const dismissRail = () => {
    currentRail?.hidePopover()
    currentRail = null
    pickedProduct?.classList.remove("picked")
    pickedProduct = null
  }

  const positionTip = (face: HTMLElement, tip: HTMLElement) => {
    const r = face.getBoundingClientRect()
    const tw = tip.offsetWidth || 230
    const th = tip.offsetHeight || 110
    const fitsLeft = r.left - tw - 12 >= 8
    const fitsRight = r.right + tw + 12 <= innerWidth - 8
    const x = fitsLeft
      ? r.left - tw - 10
      : fitsRight
        ? r.right + 10
        : clamp(r.left + (r.width - tw) / 2, 8, innerWidth - tw - 8)
    const y = clamp(r.top + (r.height - th) / 2, 8, innerHeight - th - 8)
    tip.style.left = `${x}px`
    tip.style.top = `${y}px`
  }

  const toggleRail = (cover: HTMLElement) => {
    const productEl = cover.closest<HTMLElement>(".product")
    const rail = productEl?.querySelector<HTMLElement>(".action-rail")
    if (!productEl || !rail) return
    if (currentRail === rail) {
      dismissRail()
      return
    }
    dismissRail()
    currentRail = rail
    pickedProduct = productEl
    productEl.classList.add("picked")
    rail.showPopover()
    const r = cover.getBoundingClientRect()
    const rw = Math.max(rail.offsetWidth || 96, r.width)
    const rh = rail.offsetHeight || 38
    rail.style.minWidth = `${r.width}px`
    rail.style.left = `${clamp(r.left + (r.width - rw) / 2, 8, innerWidth - rw - 8)}px`
    rail.style.top = `${Math.min(innerHeight - rh - 8, r.bottom + 2)}px`
    const tip = cover.nextElementSibling as HTMLElement | null
    if (tip?.classList.contains("tip")) {
      dismissTip()
      currentTip = tip
      tip.showPopover()
      positionTip(cover, tip)
    }
    B.sound?.play("uiClick")
  }

  const shakeScreen = (power = 4) => {
    if (isReducedMotion()) return
    const target = surface.querySelector(".run-layout") || surface.getElementById("app")
    target?.animate?.(
      [
        { translate: "0 0" },
        { translate: `${-power}px ${power * 0.5}px` },
        { translate: `${power}px ${-power * 0.5}px` },
        { translate: `${-power * 0.4}px 0` },
        { translate: "0 0" }
      ],
      { duration: 200, easing: "ease-out" }
    )
  }

  const showToast = (msg: string) => {
    B.sound?.play("error")
    const rootEl = surface.getElementById("toast-root")
    if (!rootEl) return
    const div = document.createElement("div")
    div.className = "toast"
    div.textContent = msg
    rootEl.appendChild(div)
    setTimeout(() => div.remove(), 2600)
  }

  const TIP_TRIGGERS = '.cover, .tag-pill, .boss-pill, .p-card[data-has-tip="true"]'

  const preview = (e: Event) => {
    const face = (e.target as HTMLElement | null)?.closest<HTMLElement>(TIP_TRIGGERS)
    const rel = (e as PointerEvent | FocusEvent).relatedTarget as Node | null
    if (!face || (rel && face.contains(rel))) return
    dismissTip()
    const tip = face.nextElementSibling as HTMLElement | null
    if (!tip?.classList.contains("tip")) return
    currentTip = tip
    tip.showPopover()
    positionTip(face, tip)
  }

  for (const event of ["pointerover", "focusin"]) surface.addEventListener(event, preview)
  for (const event of ["pointerout", "focusout"]) {
    surface.addEventListener(event, (e) => {
      const face = (e.target as HTMLElement | null)?.closest(TIP_TRIGGERS)
      const rel = (e as PointerEvent | FocusEvent).relatedTarget as Node | null
      if (face && (!rel || !face.contains(rel))) dismissTip()
    })
  }
  surface.addEventListener("pointerdown", (e) => {
    const target = e.target as HTMLElement | null
    if (!target?.closest(TIP_TRIGGERS)) dismissTip()
    if (!target?.closest(".cover") && !target?.closest(".action-rail")) dismissRail()
  })
  surface.addEventListener(
    "scroll",
    () => {
      dismissTip()
      dismissRail()
    },
    true
  )

  return {
    hasOpenRail: () => Boolean(currentRail),
    dismissTip,
    dismissRail,
    toggleRail,
    shakeScreen,
    showToast
  }
}
