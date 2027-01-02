import { useMediaQuery } from "@vueuse/core"

export type DeckBonusSource = "projects" | "search" | "article_end" | "articles" | "feed"

export interface DeckBonus {
  id: DeckBonusSource
  kind: "card" | "planet" | "tarot" | "joker"
  key?: string
  suit?: "Spades" | "Hearts" | "Clubs" | "Diamonds"
  rankId?: number
  enhancement?: string | null
  edition?: string | null
  seal?: string | null
  labelRu: string
  labelEn: string
}

export interface DeckToast {
  id: number
  labelRu: string
  labelEn: string
  kind: DeckBonus["kind"]
  count: number
  total: number
  allDone: boolean
}

export const DECK_BONUS_TOTAL = 5
export const POCKET_MIN_WIDTH = 1024

const DISCOVERED_KEY = "deck.discovered.v1"
const BONUSES_KEY = "deck.bonuses.v1"

const SUITS = [
  { key: "Spades", sym: "♠" },
  { key: "Hearts", sym: "♥" },
  { key: "Clubs", sym: "♣" },
  { key: "Diamonds", sym: "♦" }
] as const

const RANKS = [
  { id: 14, label: "A" },
  { id: 13, label: "K" },
  { id: 12, label: "Q" },
  { id: 11, label: "J" },
  { id: 10, label: "10" }
] as const

const ENHANCEMENTS = [
  { key: "m_mult", ru: "Множитель", en: "Mult" },
  { key: "m_bonus", ru: "Бонус", en: "Bonus" },
  { key: "m_glass", ru: "Стекло", en: "Glass" },
  { key: "m_steel", ru: "Сталь", en: "Steel" },
  { key: "m_gold", ru: "Золото", en: "Gold" },
  { key: "m_lucky", ru: "Удача", en: "Lucky" }
] as const

const EDITIONS = [
  { key: "foil", ru: "Фольга", en: "Foil" },
  { key: "holo", ru: "Голо", en: "Holo" },
  { key: "polychrome", ru: "Полихром", en: "Polychrome" }
] as const

const PLANETS = [
  { key: "c_pluto", ru: "Плутон", en: "Pluto" },
  { key: "c_mercury", ru: "Меркурий", en: "Mercury" },
  { key: "c_venus", ru: "Венера", en: "Venus" },
  { key: "c_earth", ru: "Земля", en: "Earth" },
  { key: "c_mars", ru: "Марс", en: "Mars" },
  { key: "c_jupiter", ru: "Юпитер", en: "Jupiter" },
  { key: "c_saturn", ru: "Сатурн", en: "Saturn" }
] as const

const TAROTS = [
  { key: "c_magician", ru: "Маг", en: "The Magician" },
  { key: "c_empress", ru: "Императрица", en: "The Empress" },
  { key: "c_emperor", ru: "Император", en: "The Emperor" },
  { key: "c_hermit", ru: "Отшельник", en: "The Hermit" },
  { key: "c_temperance", ru: "Умеренность", en: "Temperance" },
  { key: "c_chariot", ru: "Колесница", en: "The Chariot" },
  { key: "c_justice", ru: "Справедливость", en: "Justice" }
] as const

const JOKERS = [
  { key: "j_jolly", ru: "Весёлый джокер", en: "Jolly Joker" },
  { key: "j_zany", ru: "Безумный джокер", en: "Zany Joker" },
  { key: "j_mad", ru: "Шальной джокер", en: "Mad Joker" },
  { key: "j_crazy", ru: "Чокнутый джокер", en: "Crazy Joker" },
  { key: "j_droll", ru: "Забавный джокер", en: "Droll Joker" },
  { key: "j_sly", ru: "Хитрый джокер", en: "Sly Joker" },
  { key: "j_half", ru: "Половинный джокер", en: "Half Joker" },
  { key: "j_abstract", ru: "Абстрактный джокер", en: "Abstract Joker" },
  { key: "j_banner", ru: "Знамя", en: "Banner" }
] as const

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!

const rollBonus = (id: DeckBonusSource, existing: DeckBonus[]): DeckBonus => {
  const usedKeys = new Set(existing.map((b) => b.key).filter(Boolean))
  const roll = Math.random()

  if (roll < 0.1) {
    const pool = JOKERS.filter((item) => !usedKeys.has(item.key))
    const item = pick(pool.length ? pool : JOKERS)
    return { id, kind: "joker", key: item.key, labelRu: item.ru, labelEn: item.en }
  }
  if (roll < 0.3) {
    const pool = TAROTS.filter((item) => !usedKeys.has(item.key))
    const item = pick(pool.length ? pool : TAROTS)
    return { id, kind: "tarot", key: item.key, labelRu: item.ru, labelEn: item.en }
  }
  if (roll < 0.55) {
    const pool = PLANETS.filter((item) => !usedKeys.has(item.key))
    const item = pick(pool.length ? pool : PLANETS)
    return { id, kind: "planet", key: item.key, labelRu: item.ru, labelEn: item.en }
  }

  const suit = pick(SUITS)
  const rank = pick(RANKS)
  const enh = pick(ENHANCEMENTS)
  const ed = Math.random() < 0.4 ? pick(EDITIONS) : null
  const seal = !ed && Math.random() < 0.3 ? (Math.random() < 0.5 ? "Red" : "Gold") : null
  const suffixRu = ed ? `${enh.ru}, ${ed.ru}` : enh.ru
  const suffixEn = ed ? `${enh.en}, ${ed.en}` : enh.en
  return {
    id,
    kind: "card",
    suit: suit.key,
    rankId: rank.id,
    enhancement: enh.key,
    edition: ed?.key ?? null,
    seal,
    labelRu: `${rank.label}${suit.sym} (${suffixRu})`,
    labelEn: `${rank.label}${suit.sym} (${suffixEn})`
  }
}

export const usePocket = () => {
  const isSupported = useMediaQuery(`(min-width: ${POCKET_MIN_WIDTH}px)`, { ssrWidth: 0 })

  const state = useState("deck-state", () => ({
    hydrated: false,
    discovered: false,
    bonuses: [] as DeckBonus[],
    openRequest: 0,
    toast: null as DeckToast | null
  }))

  const hydrate = () => {
    if (state.value.hydrated || import.meta.server) return
    state.value.hydrated = true
    try {
      state.value.discovered = localStorage.getItem(DISCOVERED_KEY) === "1"
      const saved = JSON.parse(localStorage.getItem(BONUSES_KEY) || "[]")
      if (Array.isArray(saved)) state.value.bonuses = saved
    } catch {
      /* storage unavailable */
    }
  }

  const openDeck = () => {
    if (!isSupported.value) return
    hydrate()
    state.value.discovered = true
    state.value.toast = null
    try {
      localStorage.setItem(DISCOVERED_KEY, "1")
    } catch {
      /* storage unavailable */
    }
    state.value.openRequest++
  }

  const claimBonus = (id: DeckBonusSource) => {
    if (!isSupported.value) return
    hydrate()
    if (!state.value.discovered) return
    if (state.value.bonuses.some((b) => b.id === id)) return
    const reward = rollBonus(id, state.value.bonuses)
    state.value.bonuses = [...state.value.bonuses, reward]
    try {
      localStorage.setItem(BONUSES_KEY, JSON.stringify(state.value.bonuses))
    } catch {
      /* storage unavailable */
    }
    const count = state.value.bonuses.length
    state.value.toast = {
      id: Date.now(),
      labelRu: reward.labelRu,
      labelEn: reward.labelEn,
      kind: reward.kind,
      count,
      total: DECK_BONUS_TOTAL,
      allDone: count >= DECK_BONUS_TOTAL
    }
  }

  const dismissToast = () => {
    state.value.toast = null
  }

  return { state, isSupported, hydrate, openDeck, claimBonus, dismissToast }
}
