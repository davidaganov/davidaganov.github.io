import type { DeckRuntime, PlayingCard } from "./types"

const CARD_BASE = "/pocket/cards/"
const RANK_SLUG: Record<number, string> = { 14: "a", 13: "k", 12: "q", 11: "j" }

const POOLS: Record<string, readonly string[]> = {
  Joker: ["joker-blue.png", "joker-rose.png"],
  Buffoon: ["joker-rose.png", "joker-blue.png"],
  Tarot: ["hearts-q.png", "spades-q.png", "clubs-q.png", "diamonds-q.png"],
  Arcana: ["hearts-q.png", "spades-q.png", "clubs-q.png", "diamonds-q.png"],
  Planet: ["back.png"],
  Celestial: ["back.png"],
  Spectral: ["spades-j.png", "clubs-j.png", "hearts-j.png", "diamonds-j.png"],
  Voucher: ["diamonds-k.png", "clubs-k.png", "hearts-k.png", "spades-k.png"],
  Standard: ["spades-a.png", "hearts-q.png", "clubs-k.png", "diamonds-j.png"]
}

const PLANET_TINT: Record<string, string> = {
  c_pluto: "hue-rotate(210deg) saturate(1.15)",
  c_mercury: "hue-rotate(155deg) saturate(1.2)",
  c_venus: "hue-rotate(320deg) saturate(1.25)",
  c_earth: "hue-rotate(120deg) saturate(1.2)",
  c_mars: "hue-rotate(345deg) saturate(1.35)",
  c_jupiter: "hue-rotate(25deg) saturate(1.25)",
  c_saturn: "hue-rotate(48deg) saturate(1.2)",
  c_uranus: "hue-rotate(175deg) saturate(1.25)",
  c_neptune: "hue-rotate(225deg) saturate(1.35)",
  c_planet_x: "hue-rotate(275deg) saturate(1.3)",
  c_ceres: "hue-rotate(85deg) saturate(1.15)",
  c_eris: "hue-rotate(295deg) saturate(1.3)"
}

const KIND_TINTS: Record<string, readonly string[]> = {
  Joker: [
    "hue-rotate(0deg)",
    "hue-rotate(32deg) saturate(1.15)",
    "hue-rotate(72deg) saturate(1.12)",
    "hue-rotate(128deg) saturate(1.18)",
    "hue-rotate(168deg) saturate(1.15)",
    "hue-rotate(212deg) saturate(1.18)",
    "hue-rotate(258deg) saturate(1.2)",
    "hue-rotate(308deg) saturate(1.18)"
  ],
  Buffoon: [
    "hue-rotate(340deg) saturate(1.22)",
    "hue-rotate(18deg) saturate(1.2)",
    "hue-rotate(285deg) saturate(1.2)"
  ],
  Tarot: [
    "hue-rotate(255deg) saturate(1.22)",
    "hue-rotate(285deg) saturate(1.2)",
    "hue-rotate(315deg) saturate(1.18)",
    "hue-rotate(22deg) saturate(1.22)",
    "hue-rotate(195deg) saturate(1.15)",
    "hue-rotate(152deg) saturate(1.15)"
  ],
  Arcana: [
    "hue-rotate(265deg) saturate(1.25)",
    "hue-rotate(295deg) saturate(1.22)",
    "hue-rotate(235deg) saturate(1.2)"
  ],
  Spectral: [
    "hue-rotate(145deg) saturate(1.35) brightness(1.06)",
    "hue-rotate(175deg) saturate(1.35) brightness(1.08)",
    "hue-rotate(205deg) saturate(1.3) brightness(1.06)",
    "hue-rotate(245deg) saturate(1.35) brightness(1.08)"
  ],
  Voucher: [
    "hue-rotate(0deg) saturate(1.2)",
    "hue-rotate(34deg) saturate(1.22)",
    "hue-rotate(138deg) saturate(1.18)",
    "hue-rotate(215deg) saturate(1.2)",
    "hue-rotate(288deg) saturate(1.22)"
  ],
  Standard: [
    "hue-rotate(0deg)",
    "hue-rotate(20deg) saturate(1.12)",
    "hue-rotate(190deg) saturate(1.15)",
    "hue-rotate(330deg) saturate(1.12)"
  ]
}

const hashKey = (str: string): number =>
  Array.from(String(str || "")).reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, 5381)

const spriteImg = (file: string, filter?: string): string =>
  `<img class="card-sprite" src="${CARD_BASE}${file}?v=2"${filter ? ` style="filter:${filter}"` : ""} alt="" draggable="false">`

export default function art(B: DeckRuntime): void {
  B.cardSprite = (card: Partial<PlayingCard>) => {
    if (card.faceDown || card.enhancement === "m_stone") return `${CARD_BASE}back.png?v=2`
    const suit = String(card.suit || "Spades").toLowerCase()
    const rank = (card.rankId ? RANK_SLUG[card.rankId] : undefined) || String(card.rankId ?? "a")
    return `${CARD_BASE}${suit}-${rank}.png?v=2`
  }

  B.portrait = () => spriteImg("joker-rose.png")

  B.shopSpriteUrl = (kind: string, key?: string) => {
    const seed = hashKey(key || kind)
    const files = POOLS[kind] || POOLS.Joker!
    return `${CARD_BASE}${files[seed % files.length]!}?v=2`
  }

  B.shopArt = (kind: string, key?: string) => {
    const seed = hashKey(key || kind)
    const files = POOLS[kind] || POOLS.Joker!
    let tint: string | undefined
    if (kind === "Planet" || kind === "Celestial") {
      tint = (key && PLANET_TINT[key]) || `hue-rotate(${(seed % 12) * 30}deg) saturate(1.2)`
    } else {
      const palette = KIND_TINTS[kind]
      if (palette) tint = palette[(seed >>> 3) % palette.length]
    }
    return spriteImg(files[seed % files.length]!, tint)
  }
}
