import art from "./art"
import audio from "./audio"
import motion from "./motion"
import records from "./records"
import { createRules } from "./rules"
import scoring from "./scoring"
import marketCss from "./styles/market.css?inline"
import scoreCss from "./styles/score.css?inline"
import tableCss from "./styles/table.css?inline"
import type { DeckMountEvents } from "./types"
import ui from "./ui"

export const mount = (
  host: HTMLElement,
  events: DeckMountEvents,
  signal: AbortSignal
): ((initialSeed?: string) => void) => {
  const surface = host.shadowRoot || host.attachShadow({ mode: "open" })
  const style = document.createElement("style")
  style.textContent = `${tableCss}\n${marketCss}\n${scoreCss}`
  surface.replaceChildren(style)
  signal.throwIfAborted()

  for (const id of ["app", "modal-root", "toast-root"]) {
    const anchor = document.createElement("div")
    anchor.id = id
    surface.append(anchor)
  }

  const rules = createRules(events.locale)
  art(rules)
  audio(rules, surface, signal)
  records(rules, events)
  motion(rules, surface, signal)
  scoring(rules, surface)
  return ui(rules, surface, events, signal)
}
