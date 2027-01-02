import type { DeckRunLike, DeckRuntime } from "../types"

export const updateRerollCost = (game: DeckRunLike, skipIncrement = false): void => {
  if (game.freeRerolls > 0) {
    game.rerollCost = 0
    return
  }
  if (!skipIncrement) game.rerollCostIncrease += 1
  const base = game.tempRerollBase !== null ? game.tempRerollBase : game.baseRerollCost
  game.rerollCost = Math.max(0, base + game.rerollCostIncrease)
}

export const generateShopCard = (B: DeckRuntime, game: DeckRunLike): DeckRunLike => {
  const forced = B.Meta.consumeTagsByType(game, "store_joker_create") as DeckRunLike | null
  if (forced) {
    B.Meta.consumeTagsByType(game, "store_joker_modify", { card: forced })
    return forced
  }

  const r = game.shopRates
  const total = r.joker + r.tarot + r.planet + r.playingCard + r.spectral
  const poll = game.rng.next(`shop_type${game.ante}`) * total
  let acc = 0
  let item: DeckRunLike

  if (poll <= (acc += r.joker)) {
    item = game.createJoker({ inShopOrPack: true })
  } else if (poll <= (acc += r.tarot)) {
    item = game.createConsumable("Tarot")
  } else if (poll <= (acc += r.planet)) {
    item = game.createConsumable("Planet")
  } else if (poll <= acc + r.playingCard) {
    const card = game.createPlayingCard(
      game.rng.pick(B.DATA.SUITS, "shop_pc_s"),
      game.rng.pick(B.DATA.RANKS, "shop_pc_r").id
    )
    if (game.usedVouchers.v_illusion && game.rng.next("illusion_enh") > 0.6) {
      card.enhancement = game.rng.pick(Object.keys(B.DATA.ENHANCEMENTS), "illusion_et")
    }
    if (game.usedVouchers.v_illusion && game.rng.next("illusion_ed") > 0.8) {
      card.edition = game.pollEdition("illusion_ed_t", 1, true, true)
    }
    item = { uid: card.uid, type: "PlayingCard", card, baseCost: 1, cost: 1, edition: card.edition }
    game.recalcCardCost(item)
  } else {
    item = game.createConsumable("Spectral")
  }

  if (item.type === "Joker") B.Meta.consumeTagsByType(game, "store_joker_modify", { card: item })
  return item
}

const pickRandomVoucher = (B: DeckRuntime, game: DeckRunLike, excludeSet?: Set<string>): string => {
  const pool = (Object.values(B.DATA.VOUCHERS) as DeckRunLike[]).filter((v) => {
    if (game.usedVouchers[v.key] || excludeSet?.has(v.key)) return false
    if (v.requires) return v.requires.every((req: string) => Boolean(game.usedVouchers[req]))
    return true
  })
  return game.rng.pick(pool, `voucher${game.ante}`)?.key || "v_blank"
}

const makeVoucherItem = (B: DeckRuntime, game: DeckRunLike, key: string): DeckRunLike => {
  const def = B.DATA.VOUCHERS[key]
  const item: DeckRunLike = {
    uid: game.nextUid(),
    type: "Voucher",
    key,
    baseCost: def.cost || 10,
    cost: def.cost || 10
  }
  game.recalcCardCost(item)
  return item
}

const pickRandomBooster = (B: DeckRuntime, game: DeckRunLike): string => {
  if (!game.firstShopBuffoonGiven) {
    game.firstShopBuffoonGiven = true
    return game.rng.pick(["p_buffoon_normal_1", "p_buffoon_normal_2"], "first_buf")
  }
  const all = Object.values(B.DATA.BOOSTERS) as Array<{ key: string; weight?: number }>
  const totalW = all.reduce((a, b) => a + (b.weight || 1), 0)
  const poll = game.rng.next(`booster${game.ante}`) * totalW
  let acc = 0
  for (const b of all) {
    acc += b.weight || 1
    if (poll <= acc) return b.key
  }
  return all[0]!.key
}

export const enterShop = (B: DeckRuntime, game: DeckRunLike): void => {
  game.state = "SHOP"
  game.tempRerollBase = null
  game.rerollCostIncrease = 0
  game.freeRerolls = game.countJoker("j_chaos")
  B.Meta.consumeTagsByType(game, "shop_start")
  updateRerollCost(game, true)

  game.shop.cards = Array.from({ length: game.shopCardSlots }, () => generateShopCard(B, game))
  game.shop.vouchers = []
  if (!game.shop.currentAnteVoucher) game.shop.currentAnteVoucher = pickRandomVoucher(B, game)
  if (game.shop.currentAnteVoucher && !game.usedVouchers[game.shop.currentAnteVoucher]) {
    game.shop.vouchers.push(makeVoucherItem(B, game, game.shop.currentAnteVoucher))
  }
  const extraVouchers = Number(B.Meta.consumeTagsByType(game, "voucher_add") || 0)
  for (let i = 0; i < extraVouchers; i++) {
    const exclude = new Set<string>(game.shop.vouchers.map((v: { key: string }) => v.key))
    const vk = pickRandomVoucher(B, game, exclude)
    if (vk) game.shop.vouchers.push(makeVoucherItem(B, game, vk))
  }

  game.shop.boosters = []
  for (let i = 0; i < 2; i++) {
    const bk = pickRandomBooster(B, game)
    const def = B.DATA.BOOSTERS[bk]
    const bItem: DeckRunLike = {
      uid: game.nextUid(),
      type: "Booster",
      key: bk,
      baseCost: def.cost,
      cost: def.cost
    }
    game.recalcCardCost(bItem)
    game.shop.boosters.push(bItem)
  }

  if (B.Meta.consumeTagsByType(game, "shop_coupon")) {
    for (const item of [...game.shop.cards, ...game.shop.boosters]) {
      item.couponed = true
      game.recalcCardCost(item)
    }
  }
}

export const rerollShop = (B: DeckRuntime, game: DeckRunLike) => {
  const L = B.text
  if (game.state !== "SHOP") return { ok: false, reason: L.notShop }
  if (game.dollars - game.rerollCost < game.getBankruptLimit())
    return { ok: false, reason: `${L.poor} ($${game.rerollCost})` }
  if (game.freeRerolls > 0) {
    game.freeRerolls -= 1
    updateRerollCost(game, true)
  } else {
    game.dollars -= game.rerollCost
    updateRerollCost(game, false)
  }
  game.shop.cards = Array.from({ length: game.shopCardSlots }, () => generateShopCard(B, game))
  game.notifyJokers("reroll")
  return { ok: true }
}

export const buyShopCard = (B: DeckRuntime, game: DeckRunLike, uid: number, buyAndUse = false) => {
  const L = B.text
  if (game.state !== "SHOP") return { ok: false, reason: L.notShop }
  const idx = game.shop.cards.findIndex((c: { uid: number }) => c.uid === uid)
  if (idx < 0) return { ok: false, reason: L.missingItem }
  const item = game.shop.cards[idx]
  if (game.dollars - item.cost < game.getBankruptLimit()) return { ok: false, reason: L.poor }

  if (item.type === "Joker") {
    const extraSlot = item.edition === "negative" ? 1 : 0
    if (game.jokers.length >= game.getJokerSlots() + extraSlot)
      return { ok: false, reason: L.noJokers }
    game.dollars -= item.cost
    game.shop.cards.splice(idx, 1)
    game.jokers.push(item)
    return { ok: true }
  }
  if (item.type === "PlayingCard") {
    game.dollars -= item.cost
    game.shop.cards.splice(idx, 1)
    game.deck.push(item.card)
    game.notifyJokers("card_added", { count: 1 })
    return { ok: true }
  }
  if (buyAndUse) {
    const check = B.Consumables.canUseConsumable(item, game, [])
    if (!check.ok) return check
    game.dollars -= item.cost
    game.shop.cards.splice(idx, 1)
    B.Consumables.useConsumable(item, game, [])
    return { ok: true }
  }
  if (!game.canAddConsumable()) return { ok: false, reason: L.noCons }
  game.dollars -= item.cost
  game.shop.cards.splice(idx, 1)
  game.consumables.push(item)
  return { ok: true }
}

export const redeemVoucher = (B: DeckRuntime, game: DeckRunLike, uid: number) => {
  const L = B.text
  if (game.state !== "SHOP") return { ok: false, reason: L.notShop }
  const idx = game.shop.vouchers.findIndex((v: { uid: number }) => v.uid === uid)
  if (idx < 0) return { ok: false, reason: L.missingVoucher }
  const v = game.shop.vouchers[idx]
  if (game.dollars - v.cost < game.getBankruptLimit()) return { ok: false, reason: L.poor }
  game.dollars -= v.cost
  game.shop.vouchers.splice(idx, 1)
  if (game.shop.currentAnteVoucher === v.key) game.shop.currentAnteVoucher = null
  B.Meta.applyVoucher(game, v.key)
  return { ok: true }
}

export const sellJoker = (B: DeckRuntime, game: DeckRunLike, uid: number) => {
  const L = B.text
  const idx = game.jokers.findIndex((j: { uid: number }) => j.uid === uid)
  if (idx < 0) return { ok: false, reason: L.missingJoker }
  const j = game.jokers[idx]
  if (j.eternal) return { ok: false, reason: L.cannotSell }
  game.dollars += j.sellCost
  game.jokers.splice(idx, 1)
  B.Jokers.onJokerSold(j, game)
  game.notifyJokers("card_sold", { item: j })
  if (B.Blinds.isBossActive(game) && game.currentBlind.key === "bl_final_leaf") {
    game.blindState.soldJokerThisBlind = true
    B.Blinds.updateCardDebuffs(game)
  }
  return { ok: true }
}

export const sellConsumable = (B: DeckRuntime, game: DeckRunLike, uid: number) => {
  const idx = game.consumables.findIndex((c: { uid: number }) => c.uid === uid)
  if (idx < 0) return { ok: false, reason: B.text.missingCons }
  const c = game.consumables[idx]
  game.dollars += c.sellCost
  game.consumables.splice(idx, 1)
  game.notifyJokers("card_sold", { item: c })
  return { ok: true }
}

export const useOwnedConsumable = (B: DeckRuntime, game: DeckRunLike, uid: number) => {
  const idx = game.consumables.findIndex((c: { uid: number }) => c.uid === uid)
  if (idx < 0) return { ok: false, reason: B.text.missingCons }
  const res = B.Consumables.useConsumable(game.consumables[idx], game, game.getSelectedCards())
  if (!res.ok) return res
  game.consumables.splice(idx, 1)
  game.selectedIds = []
  return { ok: true }
}
