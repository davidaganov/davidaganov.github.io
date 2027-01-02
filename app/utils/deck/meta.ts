import type { DeckRunLike, DeckRuntime, PlayingCard, SuitName } from "./types"

const PACK_TAG_MAP: Record<string, string> = {
  tag_standard: "p_standard_mega_1",
  tag_charm: "p_arcana_mega_1",
  tag_meteor: "p_celestial_mega_1",
  tag_buffoon: "p_buffoon_mega_1",
  tag_ethereal: "p_spectral_normal_1"
}

export default function meta(B: DeckRuntime): void {
  const applyStake = (game: DeckRunLike, stakeLevel?: number) => {
    const level = stakeLevel || 1
    game.stakeLevel = level
    if (level >= 2) game.modifiers.noSmallBlindReward = true
    if (level >= 3) game.modifiers.scaling = 2
    if (level >= 4) game.modifiers.enableEternals = true
    if (level >= 5) game.baseDiscards = Math.max(0, game.baseDiscards - 1)
    if (level >= 6) game.modifiers.scaling = 3
    if (level >= 7) game.modifiers.enablePerishables = true
    if (level >= 8) game.modifiers.enableRentals = true
  }

  const applyVoucher = (game: DeckRunLike, voucherKey: string, silent = false) => {
    if (game.usedVouchers[voucherKey]) return
    game.usedVouchers[voucherKey] = true

    const actions: Record<string, () => void> = {
      v_overstock_norm: () => (game.shopCardSlots += 1),
      v_overstock_plus: () => (game.shopCardSlots += 1),
      v_clearance_sale: () => {
        game.discountPercent = 25
        game.recalcAllShopCosts()
      },
      v_liquidation: () => {
        game.discountPercent = 50
        game.recalcAllShopCosts()
      },
      v_hone: () => (game.editionRate = 2),
      v_glow_up: () => (game.editionRate = 4),
      v_reroll_surplus: () => {
        game.baseRerollCost = Math.max(1, game.baseRerollCost - 2)
        game.updateRerollCost(true)
      },
      v_reroll_glut: () => {
        game.baseRerollCost = Math.max(1, game.baseRerollCost - 2)
        game.updateRerollCost(true)
      },
      v_crystal_ball: () => (game.baseConsumableSlots += 1),
      v_grabber: () => (game.baseHands += 1),
      v_nacho_tong: () => (game.baseHands += 1),
      v_wasteful: () => (game.baseDiscards += 1),
      v_recyclomancy: () => (game.baseDiscards += 1),
      v_tarot_merchant: () => (game.shopRates.tarot = 9.6),
      v_tarot_tycoon: () => (game.shopRates.tarot = 32),
      v_planet_merchant: () => (game.shopRates.planet = 9.6),
      v_planet_tycoon: () => (game.shopRates.planet = 32),
      v_seed_money: () => (game.interestCap = 50),
      v_money_tree: () => (game.interestCap = 100),
      v_antimatter: () => (game.baseJokerSlots += 1),
      v_magic_trick: () => (game.shopRates.playingCard = 4),
      v_hieroglyph: () => {
        game.ante = Math.max(0, game.ante - 1)
        game.baseHands = Math.max(1, game.baseHands - 1)
      },
      v_petroglyph: () => {
        game.ante = Math.max(0, game.ante - 1)
        game.baseDiscards = Math.max(0, game.baseDiscards - 1)
      },
      v_paint_brush: () => (game.baseHandSize += 1),
      v_palette: () => (game.baseHandSize += 1)
    }
    actions[voucherKey]?.()
    if (!silent) {
      const def = B.DATA.VOUCHERS[voucherKey]
      if (def) game.log(`Voucher: ${def.name}`)
    }
  }

  const applyDeck = (game: DeckRunLike, deckKey?: string) => {
    game.deckKey = deckKey || "b_red"
    const def = B.DATA.DECKS[game.deckKey]
    if (!def) return
    const cfg = def.config || {}

    if (cfg.discards) game.baseDiscards += cfg.discards
    if (cfg.hands) game.baseHands += cfg.hands
    if (cfg.dollars) game.dollars += cfg.dollars
    if (cfg.joker_slot) game.baseJokerSlots += cfg.joker_slot
    if (cfg.hand_size) game.baseHandSize += cfg.hand_size
    if (cfg.consumable_slot) game.baseConsumableSlots += cfg.consumable_slot
    if (cfg.spectral_rate) game.shopRates.spectral = cfg.spectral_rate
    if (cfg.ante_scaling) game.modifiers.anteScaling = cfg.ante_scaling
    if (cfg.no_interest) game.modifiers.noInterest = true
    if (cfg.extra_hand_bonus) game.modifiers.moneyPerHand = cfg.extra_hand_bonus
    if (cfg.extra_discard_bonus) game.modifiers.moneyPerDiscard = cfg.extra_discard_bonus
    if (cfg.voucher) applyVoucher(game, cfg.voucher, true)
    if (cfg.vouchers) for (const vk of cfg.vouchers) applyVoucher(game, vk, true)
    if (cfg.consumables) {
      for (const ck of cfg.consumables) {
        const type = B.DATA.TAROTS[ck] ? "Tarot" : B.DATA.PLANETS[ck] ? "Planet" : "Spectral"
        const item = game.createConsumable(type, ck)
        if (item) game.consumables.push(item)
      }
    }
  }

  const buildStartingDeck = (game: DeckRunLike) => {
    const cards: PlayingCard[] = []
    const k = game.deckKey
    const ranks = B.DATA.RANKS as Array<{ id: number }>
    const suits = B.DATA.SUITS as SuitName[]

    if (k === "b_checkered") {
      for (const suit of ["Spades", "Spades", "Hearts", "Hearts"] as const) {
        for (const r of ranks) cards.push(game.createPlayingCard(suit, r.id))
      }
    } else if (k === "b_abandoned") {
      for (const suit of suits) {
        for (const r of ranks) {
          if (r.id < 11 || r.id > 13) cards.push(game.createPlayingCard(suit, r.id))
        }
      }
    } else if (k === "b_erratic") {
      for (let i = 0; i < 52; i++) {
        const suit = game.rng.pick(suits, `erratic_s${i}`)
        const r = game.rng.pick(ranks, `erratic_r${i}`)
        cards.push(game.createPlayingCard(suit, r.id))
      }
    } else {
      for (const suit of suits) {
        for (const r of ranks) cards.push(game.createPlayingCard(suit, r.id))
      }
    }
    game.deck = cards
    game.startingDeckSize = cards.length
  }

  const pickRandomTag = (game: DeckRunLike): string => {
    const eligible = (
      Object.values(B.DATA.TAGS) as Array<{ key: string; minAnte?: number }>
    ).filter((t) => (t.minAnte || 1) <= game.ante)
    return game.rng.pick(eligible, `tag${game.ante}`)?.key || "tag_handy"
  }

  const tryApplyImmediateTag = (game: DeckRunLike, tagObj: { key: string }): boolean => {
    const k = tagObj.key
    if (k === "tag_boss") {
      game.blindChoices.Boss = B.Blinds.getNewBoss(game)
      return true
    }
    if (k === "tag_handy") {
      game.dollars += game.totalHandsPlayed
      return true
    }
    if (k === "tag_garbage") {
      game.dollars += game.totalUnusedDiscards
      return true
    }
    if (k === "tag_skip") {
      game.dollars += game.skips * 5
      return true
    }
    if (k === "tag_economy") {
      game.dollars += Math.max(0, Math.min(40, game.dollars))
      return true
    }
    if (k === "tag_orbital") {
      game.levelUpHand(game.pickRandomVisibleHand(`orbital${game.ante}`), 3)
      return true
    }
    if (k === "tag_top_up") {
      for (let i = 0; i < 2; i++) {
        if (game.jokers.length < game.getJokerSlots()) {
          const j = game.createJoker({ forceRarity: 1, noStickers: true })
          if (j) game.jokers.push(j)
        }
      }
      return true
    }
    if (PACK_TAG_MAP[k]) {
      game.pendingFreePacks.push(PACK_TAG_MAP[k])
      return true
    }
    return false
  }

  const addTag = (game: DeckRunLike, tagKey: string) => {
    if (!B.DATA.TAGS[tagKey]) return
    let copies = 1
    if (tagKey !== "tag_double") {
      const doubles = game.tags.filter((t: { key: string }) => t.key === "tag_double")
      if (doubles.length > 0) {
        copies += doubles.length
        game.tags = game.tags.filter((t: { key: string }) => t.key !== "tag_double")
      }
    }
    for (let i = 0; i < copies; i++) {
      const tagObj = { uid: game.nextUid(), key: tagKey }
      if (!tryApplyImmediateTag(game, tagObj)) game.tags.push(tagObj)
    }
  }

  const consumeTagsByType = (
    game: DeckRunLike,
    type: string,
    ctx?: { card?: DeckRunLike }
  ): unknown => {
    const remaining: Array<{ uid: number; key: string }> = []
    let result: unknown = null

    for (const t of game.tags as Array<{ uid: number; key: string }>) {
      const cfg = B.DATA.TAGS[t.key]?.config || {}
      if (type === "round_start" && t.key === "tag_juggle") {
        game.tempHandSizeBonus += 3
        continue
      }
      if (type === "eval" && t.key === "tag_investment" && game.currentBlind?.boss) {
        result = Number(result || 0) + 25
        continue
      }
      if (type === "shop_start" && t.key === "tag_d_six") {
        game.tempRerollBase = 0
        continue
      }
      if (type === "voucher_add" && t.key === "tag_voucher") {
        result = Number(result || 0) + 1
        continue
      }
      if (type === "shop_coupon" && t.key === "tag_coupon") {
        result = true
        continue
      }
      if (
        type === "store_joker_create" &&
        !result &&
        (t.key === "tag_uncommon" || t.key === "tag_rare")
      ) {
        const j = game.createJoker({
          forceRarity: t.key === "tag_rare" ? 3 : 2,
          inShopOrPack: true
        })
        if (j) {
          j.cost = 0
          j.freeFromTag = true
          result = j
          continue
        }
      }
      if (
        type === "store_joker_modify" &&
        !result &&
        cfg.type === "store_joker_modify" &&
        ctx?.card?.type === "Joker" &&
        !ctx.card.edition
      ) {
        ctx.card.edition = cfg.edition
        ctx.card.cost = 0
        ctx.card.freeFromTag = true
        result = true
        continue
      }
      remaining.push(t)
    }
    game.tags = remaining
    return result
  }

  B.Meta = {
    applyStake,
    applyDeck,
    buildStartingDeck,
    applyVoucher,
    pickRandomTag,
    addTag,
    consumeTagsByType
  }
}
