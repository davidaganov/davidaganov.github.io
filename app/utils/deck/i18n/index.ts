import type { DeckLocale, DeckRuntime, DeckTextCatalog } from "../types"
import en from "./en"
import enCards from "./en-cards"
import ru from "./ru"
import ruCards from "./ru-cards"
import ruTemplates from "./ru-templates"

const russianDescription = (
  group: string,
  entry: Record<string, unknown>,
  text: DeckTextCatalog,
  cards: Record<string, { name: string; desc?: string }>,
  template?: string
): string | null => {
  if (!template) return null
  const c = (entry.config || {}) as Record<string, unknown>
  const extra = (c.extra || {}) as Record<string, unknown>
  const key = String(entry.key || "")
  let vars: unknown[] | undefined

  if (group === "BOOSTERS") vars = [c.choose, c.extra]
  if (group === "JOKERS") {
    if (key === "j_joker") vars = [c.mult]
    if (["j_jolly", "j_zany", "j_mad", "j_crazy", "j_droll"].includes(key))
      vars = [c.t_mult, cards[String(c.type || "")]?.name]
    if (["j_sly", "j_wily", "j_clever", "j_devious", "j_crafty"].includes(key))
      vars = [c.t_chips, cards[String(c.type || "")]?.name]
    if (["j_greedy_joker", "j_lusty_joker", "j_wrathful_joker", "j_gluttenous_joker"].includes(key))
      vars = [extra.s_mult, text.suits[String(extra.suit || "")]]
    if (key === "j_half") vars = [extra.mult, extra.size]
  }
  if (!vars || vars.some((v) => v == null)) return null
  return template.replace(/#(\d+)#/g, (match, n) => String(vars?.[Number(n) - 1] ?? match))
}

export const localize = (B: DeckRuntime, locale?: string): void => {
  B.locale = (locale === "en" ? "en" : "ru") as DeckLocale
  B.text = (B.locale === "en" ? en : ru) as DeckTextCatalog
  B.cards = (B.locale === "en" ? enCards : ruCards) as Record<
    string,
    { name: string; desc?: string }
  >
  const templates = ruTemplates as Record<string, string>

  for (const [group, entries] of Object.entries(B.DATA)) {
    if (group === "RANKS" || group === "SUITS") continue
    for (const entry of Object.values(entries as Record<string, Record<string, unknown>>)) {
      const key = String(entry.key || "")
      const copy = B.cards[key]
      if (!copy) throw new Error("Missing translation: " + key)
      Object.assign(entry, copy)
      if (B.locale === "ru") {
        const rendered = russianDescription(group, entry, B.text, B.cards, templates[key])
        if (rendered && !/#\d+#/.test(rendered)) entry.desc = rendered
      }
    }
  }
  B.handName = (key: string) => (key === "Royal Flush" ? B.text.royal : B.cards[key]?.name || "—")
  B.rankName = (key: string) => B.text.ranksLong[key] || key
  B.planetDescription = (key: string, game) => {
    if (B.locale !== "ru") return null
    const hand = (B.DATA.POKER_HANDS as Array<Record<string, unknown>>).find(
      (h) => h.planet === key
    )
    if (!hand || !templates[key]) return null
    const handKey = String(hand.key)
    const vars = [game.hands[handKey]?.level || 1, hand.name, hand.lMult, hand.lChips]
    return templates[key].replace(/#(\d+)#/g, (_, n) => String(vars[Number(n) - 1]))
  }
}
