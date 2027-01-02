import { isReducedMotion } from "../helpers"

const OUT_EASE = "cubic-bezier(0.4, 0, 1, 1)"
const IN_SPRING = "cubic-bezier(0.22, 1.16, 0.36, 1)"
const OUT_MS = 165

const animateOut = (
  surface: ShadowRoot,
  prevState: string,
  nextState: string
): Promise<unknown> => {
  const animations: Animation[] = []
  const push = (el: Element | null, kf: Keyframe[], duration = OUT_MS) => {
    if (el && typeof el.animate === "function") {
      animations.push(el.animate(kf, { duration, easing: OUT_EASE, fill: "forwards" }))
    }
  }

  if (prevState === "START") {
    push(surface.querySelector(".welcome"), [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateY(22px) scale(0.94)" }
    ])
  } else if (nextState === "START") {
    push(surface.querySelector(".sidebar"), [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateX(-48px)" }
    ])
    push(surface.querySelector(".top-bar"), [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateY(-32px)" }
    ])
    push(surface.querySelector(".stage"), [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateY(44px)" }
    ])
  } else if (prevState === "BLIND_SELECT") {
    surface.querySelectorAll(".blind-col").forEach((col, i) => {
      push(
        col,
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: "translateY(76px)" }
        ],
        OUT_MS - i * 15
      )
    })
    push(surface.querySelector(".blind-select-head"), [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateY(-14px)" }
    ])
  } else if (prevState === "SHOP") {
    push(surface.querySelector(".counter"), [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateX(-36px)" }
    ])
    surface.querySelectorAll(".stock").forEach((shelf) => {
      push(shelf, [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translateY(56px)" }
      ])
    })
  } else if (prevState === "CASH_OUT") {
    push(surface.querySelector(".cashout-box"), [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateY(-54px) scale(0.96)" }
    ])
  } else if (prevState === "VICTORY" || prevState === "GAME_OVER") {
    push(surface.querySelector(".end-screen"), [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateY(-44px) scale(0.95)" }
    ])
  } else if (prevState === "PLAYING") {
    push(surface.querySelector(".hand-area"), [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "translateY(40px)" }
    ])
  }

  return Promise.allSettled(animations.map((a) => a.finished))
}

const animateIn = (surface: ShadowRoot, prevState: string, nextState: string): void => {
  const fly = (el: Element | null, from: string, delay = 0, duration = 310) => {
    if (!el || typeof el.animate !== "function") return
    el.animate(
      [
        { opacity: 0, transform: from },
        { opacity: 1, transform: "none" }
      ],
      { duration, delay, easing: IN_SPRING, fill: "backwards" }
    )
  }

  if (nextState === "START") {
    fly(surface.querySelector(".welcome"), "translateY(16px) scale(0.93)", 0, 290)
    return
  }

  if (prevState === "START") {
    fly(surface.querySelector(".sidebar"), "translateX(-44px)", 0, 320)
    fly(surface.querySelector(".top-bar"), "translateY(-28px)", 40, 300)
  }

  if (nextState === "BLIND_SELECT") {
    fly(surface.querySelector(".blind-select-head"), "translateY(-14px)", 0, 240)
    surface.querySelectorAll(".blind-col").forEach((col, i) => {
      fly(col, "translateY(76px)", i * 55, 340)
    })
  } else if (nextState === "SHOP") {
    fly(surface.querySelector(".counter"), "translateX(-34px)", 0, 300)
    surface.querySelectorAll(".stock").forEach((shelf, i) => {
      fly(shelf, "translateY(56px)", 35 + i * 55, 320)
    })
  } else if (nextState === "CASH_OUT") {
    fly(surface.querySelector(".cashout-box"), "translateY(64px) scale(0.95)", 0, 320)
  } else if (nextState === "PLAYING") {
    fly(surface.querySelector(".hand-toolbar"), "translateY(-18px)", 0, 260)
    fly(surface.querySelector(".hand-controls"), "translateY(28px)", 50, 280)
  } else if (nextState === "VICTORY" || nextState === "GAME_OVER") {
    fly(surface.querySelector(".end-screen"), "translateY(-28px) scale(0.92)", 0, 340)
  }
}

let transitioning = false

export const transitionScreen = (
  surface: ShadowRoot,
  prevState: string,
  nextState: string,
  commit: () => void
): void => {
  const skipPack = prevState === "PACK" || nextState === "PACK"
  if (
    prevState === nextState ||
    skipPack ||
    transitioning ||
    isReducedMotion() ||
    typeof surface.querySelector !== "function"
  ) {
    commit()
    return
  }

  const app = surface.getElementById("app") as HTMLElement | null
  if (!app) {
    commit()
    return
  }

  transitioning = true
  app.style.pointerEvents = "none"
  void animateOut(surface, prevState, nextState).then(() => {
    commit()
    app.style.pointerEvents = ""
    transitioning = false
    animateIn(surface, prevState, nextState)
  })
}
