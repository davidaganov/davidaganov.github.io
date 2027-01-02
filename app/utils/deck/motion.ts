import { clamp, isReducedMotion } from "./helpers"
import type { DeckRuntime } from "./types"

interface TiltState {
  tx: number
  ty: number
  cx: number
  cy: number
}

interface HeldDrag {
  el: HTMLElement
  pointer: number
  left: number
  top: number
  x: number
  y: number
  dx: number
  dy: number
  vx: number
  vy: number
  spin: number
  angle: number
  last: number
  drag?: boolean
  over?: HTMLElement | null
  frame?: number | null
}

export default function motion(B: DeckRuntime, surface: ShadowRoot, signal: AbortSignal): void {
  const owned = '[data-joker][data-owned="true"]'
  const selector = `.p-card[data-act], ${owned}`
  const idOf = (el: HTMLElement) => el.dataset.joker || el.dataset.uid || ""
  const spring = "cubic-bezier(.2,1.42,.35,1)"
  const rects = () =>
    [...surface.querySelectorAll(`#app .p-card[data-act], #app ${owned}`)] as HTMLElement[]

  B.positions = () => new Map(rects().map((el) => [idOf(el), el.getBoundingClientRect()]))

  B.settle = (before: Map<string, DOMRect>) => {
    if (isReducedMotion()) return
    let dealt = 0
    for (const [el, to] of rects().map((el) => [el, el.getBoundingClientRect()] as const)) {
      const from = before.get(idOf(el))
      const dx = from ? from.left - to.left : Math.min(340, innerWidth - to.right + 40)
      const dy = from ? from.top - to.top : 85
      if (Math.abs(dx) + Math.abs(dy) < 1) continue
      el.animate(
        [
          {
            transform: `translate3d(${dx}px,${dy}px,0) rotate(${from ? clamp(-dx * 0.07, -12, 12) : 22}deg) scale(${from ? 1 : 0.68})`,
            opacity: from ? 1 : 0
          },
          { transform: "none", opacity: 1 }
        ],
        {
          duration: from ? 315 : 415,
          delay: from ? 0 : dealt++ * 38,
          easing: spring,
          fill: "backwards"
        }
      )
    }
  }

  let held: HeldDrag | null = null
  let hoveredTilt: HTMLElement | null = null
  const tilts = new Map<HTMLElement, TiltState>()
  let tiltRaf = 0

  const stepTilts = () => {
    tiltRaf = 0
    for (const [el, st] of tilts) {
      if (!el.isConnected) {
        tilts.delete(el)
        continue
      }
      st.cx += (st.tx - st.cx) * 0.14
      st.cy += (st.ty - st.cy) * 0.14
      if (st.tx === 0 && st.ty === 0 && Math.abs(st.cx) < 0.05 && Math.abs(st.cy) < 0.05) {
        el.style.removeProperty("--tilt")
        el.style.removeProperty("--pitch")
        tilts.delete(el)
      } else {
        el.style.setProperty("--tilt", `${st.cx.toFixed(2)}deg`)
        el.style.setProperty("--pitch", `${st.cy.toFixed(2)}deg`)
      }
    }
    if (tilts.size > 0) tiltRaf = requestAnimationFrame(stepTilts)
  }

  const setTiltTarget = (el: HTMLElement | null, tx: number, ty: number) => {
    if (!el) return
    let st = tilts.get(el)
    if (!st) {
      if (tx === 0 && ty === 0) return
      st = { tx, ty, cx: 0, cy: 0 }
      tilts.set(el, st)
    } else {
      st.tx = tx
      st.ty = ty
    }
    if (!tiltRaf) tiltRaf = requestAnimationFrame(stepTilts)
  }

  const releaseHoverTilt = () => {
    if (hoveredTilt) {
      setTiltTarget(hoveredTilt, 0, 0)
      hoveredTilt = null
    }
  }

  const reset = () => {
    if (!held) return
    const { el, frame, over } = held
    if (frame) cancelAnimationFrame(frame)
    held = null
    over?.classList.remove("drop-target")
    el.classList.remove("dragging")
    el.style.removeProperty("transform")
    el.style.removeProperty("transform-origin")
  }

  const follow = (now: number) => {
    const h = held
    if (!h) return
    const dt = clamp((now - h.last) / 1000, 0.001, 0.024)
    h.last = now
    const step = (v: number, d: number, k: number, drag: number) =>
      (v + k * d * dt) * Math.exp(-drag * dt)
    h.vx = step(h.vx, h.dx - h.x, 3400, 56)
    h.vy = step(h.vy, h.dy - h.y, 3400, 56)
    h.x += h.vx * dt
    h.y += h.vy * dt
    h.spin = step(h.spin, clamp(h.vx * 0.014, -18, 18) - h.angle, 590, 25)
    h.angle += h.spin * dt
    h.el.style.transform = `translate3d(${h.x}px,${h.y}px,0) rotate(${h.angle}deg) scale(1.09)`
    if (Math.abs(h.dx - h.x) + Math.abs(h.dy - h.y) + Math.abs(h.angle) + Math.abs(h.spin) > 0.06)
      h.frame = requestAnimationFrame(follow)
    else h.frame = null
  }

  surface.addEventListener("pointerdown", (raw) => {
    const e = raw as PointerEvent
    const target = e.target as HTMLElement | null
    const el = target?.closest<HTMLElement>(selector)
    if (!el || target?.closest("button") || e.button !== 0 || !e.isPrimary) return
    releaseHoverTilt()
    reset()
    const box = el.getBoundingClientRect()
    held = {
      el,
      pointer: e.pointerId,
      left: e.clientX,
      top: e.clientY,
      x: 0,
      y: 0,
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
      spin: 0,
      angle: 0,
      last: performance.now()
    }
    el.style.transformOrigin = `${e.clientX - box.x}px ${e.clientY - box.y}px`
  })

  surface.addEventListener("pointermove", (raw) => {
    const e = raw as PointerEvent
    const h = held
    if (!h) {
      const target = e.target as HTMLElement | null
      const el = target?.closest<HTMLElement>(".p-card[data-act], .product .cover") ?? null
      if (el !== hoveredTilt) {
        releaseHoverTilt()
        hoveredTilt = el
      }
      if (!el || isReducedMotion() || e.pointerType === "touch") return
      const r = el.getBoundingClientRect()
      const x = clamp((e.clientX - r.left) / r.width, 0, 1)
      const y = clamp((e.clientY - r.top) / r.height, 0, 1)
      el.style.setProperty("--shine", `${x * 100}%`)
      el.style.setProperty("--light", `${y * 100}%`)
      setTiltTarget(el, (x - 0.5) * 14, (0.5 - y) * 12)
      return
    }
    if (e.pointerId !== h.pointer) return
    h.dx = e.clientX - h.left
    h.dy = e.clientY - h.top
    if (!h.drag && Math.hypot(h.dx, h.dy) < 8) return
    if (!h.drag) {
      h.drag = true
      try {
        h.el.setPointerCapture(e.pointerId)
      } catch {
        // Ignore if pointer is no longer active
      }
    }
    const reorder =
      Boolean(h.el.dataset.joker) ||
      (h.el.dataset.act === "toggle-card" && Math.abs(h.dx) > Math.abs(h.dy))
    const over = reorder
      ? ((surface
          .elementsFromPoint(e.clientX, e.clientY)
          .find(
            (el) =>
              el !== h.el &&
              el.matches(h.el.dataset.joker ? owned : '.p-card[data-act="toggle-card"]')
          ) as HTMLElement | undefined) ?? null)
      : null
    if (over !== h.over) {
      h.over?.classList.remove("drop-target")
      h.over = over
      over?.classList.add("drop-target")
    }
    if (!isReducedMotion()) {
      h.el.classList.add("dragging")
      if (!h.frame) h.frame = requestAnimationFrame(follow)
    }
  })

  surface.addEventListener("pointerup", (raw) => {
    const e = raw as PointerEvent
    if (!held || held.pointer !== e.pointerId) return
    const { el, drag, over, top } = held
    const box = el.getBoundingClientRect()
    reset()
    if (!drag) return
    const suppress = (ev: Event) => {
      if (el.contains(ev.target as Node) && ev.isTrusted) ev.stopImmediatePropagation()
    }
    surface.addEventListener("click", suppress, true)
    setTimeout(() => surface.removeEventListener("click", suppress, true), 250)
    if (over) B.reorder(Boolean(el.dataset.joker), Number(idOf(el)), Number(idOf(over)))
    else if (
      !el.dataset.joker &&
      Math.abs(e.clientY - top) > 18 &&
      e.clientY < top !== el.classList.contains("selected")
    )
      el.click()
    if (el.isConnected && !isReducedMotion()) {
      const to = el.getBoundingClientRect()
      el.animate(
        [
          { transform: `translate(${box.left - to.left}px,${box.top - to.top}px) scale(1.08)` },
          { transform: "none" }
        ],
        { duration: 300, easing: spring }
      )
    }
  })

  surface.addEventListener("pointerleave", releaseHoverTilt)
  surface.addEventListener("pointercancel", reset)
  surface.addEventListener("lostpointercapture", reset)
  window.addEventListener(
    "blur",
    () => {
      reset()
      releaseHoverTilt()
    },
    { signal }
  )

  B.discard = (done: () => void) => {
    B.sound?.play("cardDiscard")
    const app = surface.querySelector("#app") as HTMLElement | null
    if (!app || isReducedMotion()) return done()
    app.inert = true
    const flights = [...app.querySelectorAll(".p-card.selected")].map(
      (el, i) =>
        el.animate(
          [
            { transform: "none" },
            { transform: "translateY(-12px)", offset: 0.2 },
            { transform: "translate(-125px,95px) rotate(-22deg) scale(.65)", opacity: 0 }
          ],
          { duration: 260, delay: i * 35, easing: "ease-in", fill: "forwards" }
        ).finished
    )
    void Promise.allSettled(flights).then(() => {
      app.inert = false
      done()
    })
  }
}
