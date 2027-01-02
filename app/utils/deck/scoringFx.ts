export const createScoringFx = (ms: (base: number, min?: number) => number) => {
  const pulse = (el: Element | null, amount = 1.18, dir = -1) =>
    el?.animate(
      [{ scale: 1 }, { scale: amount, rotate: `${dir * 2.5}deg`, offset: 0.32 }, { scale: 1 }],
      { duration: ms(280, 120), easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    )

  const bumpMeter = (el: HTMLElement | null) => {
    if (!el) return
    el.animate([{ scale: 1 }, { scale: 1.06, offset: 0.32 }, { scale: 1 }], {
      duration: ms(260, 120),
      easing: "cubic-bezier(0.22, 1, 0.36, 1)"
    })
    el.firstElementChild?.animate([{ scale: 1 }, { scale: 1.14, offset: 0.3 }, { scale: 1 }], {
      duration: ms(260, 120),
      easing: "cubic-bezier(0.22, 1, 0.36, 1)"
    })
  }

  const shake = (el: Element | null, power = 5) =>
    el?.animate(
      [
        { translate: "0 0" },
        { translate: `${-power}px ${power * 0.6}px` },
        { translate: `${power}px ${-power * 0.6}px` },
        { translate: `${-power * 0.5}px ${-power * 0.3}px` },
        { translate: "0 0" }
      ],
      { duration: ms(210, 75), easing: "ease-out" }
    )

  const ring = (host: HTMLElement, color: string) => {
    const el = document.createElement("i")
    el.className = "ring-burst"
    el.style.color = color
    host.append(el)
    el.animate(
      [
        { transform: "scale(0.35)", opacity: 0.95 },
        { transform: "scale(2.4)", opacity: 0 }
      ],
      { duration: ms(340, 110), easing: "cubic-bezier(.15,.9,.25,1)" }
    ).onfinish = () => el.remove()
  }

  const spark = (host: HTMLElement, color: string, count: number) => {
    for (let i = 0; i < count; i++) {
      const bit = document.createElement("i")
      bit.className = "spark"
      bit.style.background = color
      bit.style.color = color
      host.append(bit)
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35
      const d = 40 + Math.random() * 58
      bit.animate(
        [
          { transform: "scale(1.1)", opacity: 1 },
          {
            transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(180deg) scale(.15)`,
            opacity: 0
          }
        ],
        { duration: ms(320 + Math.random() * 200, 110), easing: "cubic-bezier(.15,.85,.3,1)" }
      ).onfinish = () => bit.remove()
    }
  }

  return { pulse, bumpMeter, shake, ring, spark }
}
