import type { DeckRunLike, DeckRuntime, PlayingCard, SuitName } from "../types"

const SUIT_SYM: Record<string, string> = { Spades: "♠", Hearts: "♥", Clubs: "♣", Diamonds: "♦" }

export const createPlayingCard = (
  B: DeckRuntime,
  game: DeckRunLike,
  suit: SuitName,
  rankId: number
) => {
  const rObj = B.DATA.RANKS.find((r: { id: number }) => r.id === rankId) || B.DATA.RANKS[0]
  return {
    uid: game.nextUid(),
    suit,
    rankId: rObj.id,
    rank: rObj.rank,
    nominal: rObj.nominal,
    enhancement: null,
    edition: null,
    seal: null,
    permaBonus: 0,
    debuffed: false,
    faceDown: false,
    playedThisAnte: false
  }
}

export const clonePlayingCard = (game: DeckRunLike, c: PlayingCard) => ({
  ...c,
  uid: game.nextUid(),
  debuffed: false,
  faceDown: false
})

export const formatCardShort = (B: DeckRuntime, c: PlayingCard): string => {
  if (c.enhancement === "m_stone") return String(B.text.stone)
  return (B.text.rankShort[c.rank] || c.rank) + (SUIT_SYM[c.suit] || "")
}

export const getItemName = (
  B: DeckRuntime,
  game: DeckRunLike,
  item: DeckRunLike | null
): string => {
  if (!item) return ""
  const map: Record<string, string> = {
    Joker: "JOKERS",
    Tarot: "TAROTS",
    Planet: "PLANETS",
    Spectral: "SPECTRALS",
    Voucher: "VOUCHERS",
    Booster: "BOOSTERS"
  }
  if (map[item.type]) return B.DATA[map[item.type]!]?.[item.key]?.name || item.key || ""
  if (item.type === "PlayingCard") return game.formatCardShort(item.card)
  return item.key || ""
}

export const recalcCardCost = (
  B: DeckRuntime,
  game: DeckRunLike,
  item: DeckRunLike | null
): void => {
  if (!item) return
  const base = item.baseCost || 1
  const extra =
    item.edition && B.DATA.EDITIONS[item.edition] ? B.DATA.EDITIONS[item.edition].extraCost || 0 : 0
  let cost = Math.max(1, Math.floor((base + extra + 0.5) * ((100 - game.discountPercent) / 100)))
  if (
    game.hasJoker("j_astronomer") &&
    (item.type === "Planet" ||
      (item.type === "Booster" && B.DATA.BOOSTERS[item.key]?.kind === "Celestial"))
  ) {
    cost = 0
  }
  if (item.rental) cost = 1
  if (item.freeFromTag || item.couponed) cost = 0
  item.cost = cost
  item.sellCost = Math.max(1, Math.floor(cost / 2)) + (item.extraValue || 0)
}

export const pollEdition = (
  game: DeckRunLike,
  rngKey: string,
  mod?: number,
  noNeg?: boolean,
  guaranteed?: boolean
): string | null => {
  const m = mod || 1
  const poll = game.rng.next(rngKey)
  if (guaranteed) {
    if (poll > 1 - 0.003 * 25 && !noNeg) return "negative"
    if (poll > 1 - 0.006 * 25) return "polychrome"
    if (poll > 1 - 0.02 * 25) return "holo"
    return "foil"
  }
  if (poll > 1 - 0.003 * m && !noNeg) return "negative"
  if (poll > 1 - 0.006 * game.editionRate * m) return "polychrome"
  if (poll > 1 - 0.02 * game.editionRate * m) return "holo"
  if (poll > 1 - 0.04 * game.editionRate * m) return "foil"
  return null
}

export const isKeyOwnedOrShown = (
  game: DeckRunLike,
  key: string,
  extraExclude?: Set<string>
): boolean => {
  if (game.hasJoker("j_ring_master")) return false
  if (extraExclude?.has(key)) return true
  return (
    game.jokers.some((j: { key: string }) => j.key === key) ||
    game.consumables.some((c: { key: string }) => c.key === key) ||
    game.shop.cards.some((c: { key?: string }) => c.key === key)
  )
}

export const createJoker = (B: DeckRuntime, game: DeckRunLike, opts?: DeckRunLike) => {
  const o = opts || {}
  let key: string | null = o.forcedKey || null
  if (!key) {
    let rarity: number = o.legendary ? 4 : o.forceRarity
    if (!rarity) {
      const rp = game.rng.next(`rarity${game.ante}`)
      rarity = rp > 0.95 ? 3 : rp > 0.7 ? 2 : 1
    }
    const pool = (Object.values(B.DATA.JOKERS) as DeckRunLike[]).filter((j) => {
      if (j.rarity !== rarity) return false
      if (isKeyOwnedOrShown(game, j.key, o.excludeKeys)) return false
      if (
        j.enhancementGate &&
        !game.deck.some((c: PlayingCard) => c.enhancement === j.enhancementGate)
      )
        return false
      if (j.noPoolFlag && game.poolFlags[j.noPoolFlag]) return false
      if (j.yesPoolFlag && !game.poolFlags[j.yesPoolFlag]) return false
      return true
    })
    key = game.rng.pick(pool, `joker_pool${rarity}_${game.ante}`)?.key || "j_joker"
  }

  const def = B.DATA.JOKERS[key!]
  const joker: DeckRunLike = {
    uid: game.nextUid(),
    type: "Joker",
    key,
    baseCost: def.cost,
    cost: def.cost,
    sellCost: Math.max(1, Math.floor(def.cost / 2)),
    extraValue: 0,
    edition:
      o.edition !== undefined
        ? o.edition
        : pollEdition(game, `joker_ed${game.ante}`, 1, false, false),
    eternal: false,
    perishable: false,
    perishableLeft: 5,
    perishableDead: false,
    rental: false,
    bossDisabled: false,
    state: {}
  }

  if (o.inShopOrPack && !o.noStickers && def.rarity !== 4) {
    const epPoll = game.rng.next(`etper${game.ante}`)
    if (game.modifiers.enableEternals && def.eternalCompat && epPoll > 0.7) joker.eternal = true
    else if (
      game.modifiers.enablePerishables &&
      def.perishableCompat &&
      epPoll > 0.4 &&
      epPoll <= 0.7
    )
      joker.perishable = true
    if (game.modifiers.enableRentals && game.rng.next(`rental${game.ante}`) > 0.7)
      joker.rental = true
  }

  B.Jokers.initJokerState(joker, game)
  recalcCardCost(B, game, joker)
  return joker
}

export const createConsumable = (
  B: DeckRuntime,
  game: DeckRunLike,
  type: "Tarot" | "Planet" | "Spectral",
  forcedKey?: string | null,
  excludeKeys?: Set<string>
) => {
  const table =
    type === "Tarot" ? B.DATA.TAROTS : type === "Planet" ? B.DATA.PLANETS : B.DATA.SPECTRALS
  let key = forcedKey || null
  if (!key) {
    const pool = (Object.values(table) as DeckRunLike[]).filter((item) => {
      if (item.key === "c_soul" || item.key === "c_black_hole") return false
      if (isKeyOwnedOrShown(game, item.key, excludeKeys)) return false
      if (
        type === "Planet" &&
        item.config.softlock &&
        game.hands[item.config.hand_type].played <= 0
      )
        return false
      return true
    })
    key =
      game.rng.pick(pool, `cons_${type}${game.ante}`)?.key ||
      (type === "Planet" ? "c_pluto" : type === "Spectral" ? "c_incantation" : "c_strength")
  }
  const def = table[key!]
  const item: DeckRunLike = {
    uid: game.nextUid(),
    type,
    key,
    baseCost: def.cost || 3,
    cost: def.cost || 3,
    sellCost: Math.max(1, Math.floor((def.cost || 3) / 2)),
    extraValue: 0,
    edition: null
  }
  recalcCardCost(B, game, item)
  return item
}
