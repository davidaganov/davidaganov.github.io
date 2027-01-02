import {
  formatScoreNumber,
  isReducedMotion,
  readStorageString,
  writeStorageString
} from "./helpers"
import { lucideIcon } from "./icons"
import { createScoringFx } from "./scoringFx"
import type { DeckRuntime, ScoreStep } from "./types"

const SPEED_KEY = "pocket.speed.v1"
const SPEEDS = [1, 2, 4] as const

const loadSpeed = (): number => {
  const val = Number(readStorageString(SPEED_KEY))
  return (SPEEDS as readonly number[]).includes(val) ? val : 1
}

export default function scoring(B: DeckRuntime, surface: ShadowRoot): void {
  const L = B.text
  let speed = loadSpeed()
  const setSpeed = (next: number) => {
    speed = (SPEEDS as readonly number[]).includes(next) ? next : 1
    writeStorageString(SPEED_KEY, String(speed))
    return speed
  }
  const cycleSpeed = () =>
    setSpeed(SPEEDS[(SPEEDS.indexOf(speed as 1 | 2 | 4) + 1) % SPEEDS.length]!)
  B.speed = { get: () => speed, cycle: cycleSpeed }

  const ms = (base: number, min = 24) => Math.max(min, Math.round(base / speed))
  const format = (n: number) => formatScoreNumber(n, B.locale)
  const { pulse, bumpMeter, shake, ring, spark } = createScoringFx(ms)

  B.animateScore = (steps: ScoreStep[], total: number, done: () => void) => {
    if (isReducedMotion()) return done()
    const app = surface.getElementById("app") as HTMLElement | null
    if (!app) return done()
    const layer = document.createElement("div")
    layer.className = "scoring"
    layer.innerHTML = `<section class="count-board">
      <div class="cast"></div>
      <div class="hand-title"></div>
      <div class="live"><b class="blue"><span>0</span></b><span class="live-x">×</span><b class="red"><span>0</span></b></div>
      <div class="score-row"></div>
      <div class="source"></div>
      <div class="score-actions">
        <button type="button" class="speed-score" aria-label="${L.speed}">${speed}×</button>
        <button type="button" class="skip-score btn-ico">${L.skip}${lucideIcon("chevron-right", 14)}</button>
      </div>
    </section>`
    surface.append(layer)

    const board = layer.querySelector(".count-board") as HTMLElement
    const row = layer.querySelector(".score-row") as HTMLElement
    const name = layer.querySelector(".source") as HTMLElement
    const title = layer.querySelector(".hand-title") as HTMLElement
    const chips = layer.querySelector(".blue") as HTMLElement
    const mult = layer.querySelector(".red") as HTMLElement
    const speedBtn = layer.querySelector(".speed-score") as HTMLButtonElement
    const skip = layer.querySelector(".skip-score") as HTMLButtonElement
    const cast = layer.querySelector(".cast") as HTMLElement

    const portraits = new Map<number, HTMLElement>()
    for (const joker of app.querySelectorAll<HTMLElement>('[data-owned="true"]')) {
      const icon = document.createElement("div")
      const artEl = joker.querySelector(".cover img, .cover svg")
      if (artEl) icon.append(artEl.cloneNode(true))
      else icon.textContent = "?"
      cast.append(icon)
      portraits.set(Number(joker.dataset.joker), icon)
    }

    const needed = Number(B.game.blindTarget) - Number(B.game.roundChips) + total
    const heat = () => {
      if (layer.classList.contains("hot")) return
      layer.classList.add("hot")
      B.sound?.play("hot")
      shake(board, 6)
    }

    app.inert = true
    skip.focus({ preventScroll: true })
    title.textContent = steps[0]?.label || "—"

    const originals = [...app.querySelectorAll<HTMLElement>(".p-card.selected")]
    const cards = new Map<number, HTMLElement>()
    const scoringIds = new Set(steps.map((s) => s.uid))
    for (const el of originals) {
      const card = el.cloneNode(true) as HTMLElement
      card.classList.remove("selected")
      card.removeAttribute("data-act")
      card.inert = true
      card.querySelector(".card-move")?.remove()
      const uid = Number(card.dataset.uid)
      if (!scoringIds.has(uid)) card.classList.add("kicker-card")
      cards.set(uid, card)
      row.append(card)
    }
    originals.forEach((el, i) => {
      const from = el.getBoundingClientRect()
      const card = row.children[i] as HTMLElement
      const to = card.getBoundingClientRect()
      el.style.visibility = "hidden"
      card.animate(
        [
          {
            transform: `translate(${from.x - to.x}px,${from.y - to.y}px) rotate(${i * 5 - 10}deg) scale(${from.width / to.width})`
          },
          { transform: "none" }
        ],
        {
          duration: ms(340, 100),
          delay: ms(i * 40, 0),
          fill: "backwards",
          easing: "cubic-bezier(.22,1.28,.3,1)"
        }
      )
    })

    let timer: ReturnType<typeof setTimeout> | undefined
    let raf = 0
    let index = 0
    let finished = false

    const finish = () => {
      if (finished) return
      finished = true
      clearTimeout(timer)
      cancelAnimationFrame(raf)
      layer.remove()
      app.inert = false
      done()
    }

    speedBtn.onclick = () => {
      speedBtn.textContent = `${cycleSpeed()}×`
      B.sound?.play("uiClick")
    }
    skip.onclick = finish

    const bank = () => {
      const scoreEl = app.querySelector(".score-val")
      if (!scoreEl) return finish()
      const target = scoreEl.getBoundingClientRect()
      const box = name.getBoundingClientRect()
      const dx = target.x + target.width / 2 - box.x - box.width / 2
      const dy = target.y + target.height / 2 - box.y - box.height / 2
      const flyDur = ms(300, 100)
      name.animate(
        [
          { transform: "none" },
          { transform: `translate(${dx}px,${dy}px) scale(.35)`, opacity: 0.15 }
        ],
        { duration: flyDur, fill: "forwards", easing: "ease-in" }
      )
      row.animate([{ opacity: 1 }, { translate: "0 -55px", opacity: 0 }], {
        duration: ms(240, 85),
        fill: "forwards"
      })
      timer = setTimeout(() => {
        finish()
        pulse(surface.querySelector(".score-val"), 1.38)
      }, flyDur)
    }

    const countUpTotal = () => {
      const dur = ms(260, 80)
      const start = performance.now()
      const tick = (now: number) => {
        if (finished) return
        const p = Math.min(1, (now - start) / dur)
        name.textContent = `+${format(Math.round(total * (1 - Math.pow(1 - p, 3))))}`
        if (p < 1) raf = requestAnimationFrame(tick)
        else name.textContent = `+${format(total)}`
      }
      raf = requestAnimationFrame(tick)
    }

    const next = () => {
      const step = steps[index]
      if (!step) {
        if (total >= needed) title.textContent = L.blindWon
        B.sound?.play(total >= needed ? "win" : "cashout")
        name.classList.add("total")
        layer.classList.add("banked")
        countUpTotal()
        pulse(name, 1.36)
        shake(board, total >= needed ? 8 : 4)
        ring(name, "#f9c22b")
        spark(name, "#fbff86", 26)
        timer = setTimeout(bank, ms(600, 190))
        return
      }
      const prev = steps[index - 1]
      if (chips.firstElementChild) chips.firstElementChild.textContent = format(step.chips)
      if (mult.firstElementChild) mult.firstElementChild.textContent = format(step.mult)
      if (total >= needed && Math.floor(step.mult * step.chips) >= needed) heat()
      for (const [uid, icon] of portraits) icon.classList.toggle("lit", step.uid === uid)
      const pillC = app.querySelector(".pill-chips")
      const pillM = app.querySelector(".pill-mult")
      if (pillC) pillC.textContent = chips.textContent
      if (pillM) pillM.textContent = mult.textContent
      if (step.chips !== prev?.chips) bumpMeter(chips)
      if (step.mult !== prev?.mult) bumpMeter(mult)

      if (prev) {
        const uid = step.uid ?? -1
        const source = cards.get(uid)
        const hit =
          source ||
          portraits.get(uid) ||
          app.querySelector<HTMLElement>(`[data-joker="${uid}"],.p-card[data-uid="${uid}"]`)
        const factor = step.factor || 1
        const add = step.mult / factor - prev.mult
        const gain = step.chips - prev.chips
        const parts: string[] = []
        const signed = (n: number) => `${n > 0 ? "+" : ""}${format(n)}`
        if (gain) parts.push(signed(gain))
        if (Math.abs(add) > 1e-7) parts.push(`${signed(add)} ${L.mult}`)
        if (factor !== 1) parts.push(`×${format(factor)}`)
        if (step.dollars) parts.push(`${signed(step.dollars)}$`)
        const color =
          factor !== 1 ? "#a884f3" : add ? "#f04f78" : step.dollars ? "#f9c22b" : "#8fd3ff"
        const rate = 1 + Math.min((index - 1) * 0.045, 0.72)
        if (factor !== 1) {
          B.sound?.play("xmult", { rate: Math.min(rate, 1.45) })
          shake(board, 6)
        } else if (Math.abs(add) > 1e-7) B.sound?.play("mult", { rate })
        else if (step.dollars) B.sound?.play("coin", { rate })
        else if (gain) B.sound?.play("chip", { rate })

        name.textContent = step.label
        name.style.color = color
        pulse(name, 1.12, index % 2 ? -1 : 1)
        const dir = index % 2 ? -1 : 1
        hit?.animate(
          [
            { translate: "0 0", scale: 1 },
            { translate: "0 -22px", rotate: `${dir * 6}deg`, scale: 1.12, offset: 0.3 },
            { translate: "0 0", scale: 1 }
          ],
          { duration: ms(300, 95), easing: "cubic-bezier(.2,1.4,.35,1)" }
        )
        const host = source || name
        if (parts.length) {
          const pop = document.createElement("strong")
          pop.className = "gain"
          pop.style.color = color
          pop.textContent = parts.join(" · ")
          host.append(pop)
          pop.animate(
            [
              { opacity: 0, transform: "translateY(8px) scale(.6)" },
              { opacity: 1, transform: "translateY(-8px) scale(1.15)", offset: 0.28 },
              { opacity: 1, transform: "translateY(-14px) scale(1)", offset: 0.72 },
              { opacity: 0, transform: "translateY(-26px) scale(.92)" }
            ],
            { duration: ms(460, 150), easing: "ease-out" }
          ).onfinish = () => pop.remove()
          spark(host, color, factor !== 1 ? 12 : 6)
        }
      } else {
        B.sound?.play("cardSlide", { rate: 1.05 })
        name.textContent = L.base
      }
      index++
      timer = setTimeout(next, ms(Math.max(steps.length > 30 ? 85 : 220, 420 - index * 14), 45))
    }
    timer = setTimeout(next, ms(290 + originals.length * 36, 85))
  }
}
