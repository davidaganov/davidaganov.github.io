import type { DeckRunLike, DeckRuntime } from "../types"

export const openBoosterPack = (
  B: DeckRuntime,
  game: DeckRunLike,
  boosterKey: string,
  returnState?: string
): void => {
  game.packReturnState = returnState || "SHOP"
  game.activePack = B.Consumables.generatePackContents(boosterKey, game)
  game.notifyJokers("booster_opened", { boosterKey })
  if (game.activePack.kind === "Arcana" || game.activePack.kind === "Spectral") {
    game.packTempHand = true
    game.selectedIds = []
    game.hand = game.rng
      .shuffle(game.deck, `pack_hand${game.round}${game.nextUid()}`)
      .slice(0, game.getHandSize())
    game.sortHand()
  } else {
    game.packTempHand = false
  }
  game.state = "PACK"
}

export const openShopBooster = (B: DeckRuntime, game: DeckRunLike, uid: number) => {
  if (game.state !== "SHOP") return { ok: false, reason: B.text.notShop }
  const boosters = game.shop.boosters as DeckRunLike[]
  const idx = boosters.findIndex((b) => b.uid === uid)
  if (idx < 0) return { ok: false, reason: B.text.missingPack }
  const b = boosters[idx]!
  if (game.dollars - b.cost < game.getBankruptLimit()) return { ok: false, reason: B.text.poor }
  game.dollars -= b.cost
  boosters.splice(idx, 1)
  openBoosterPack(B, game, b.key, "SHOP")
  return { ok: true }
}

export const openNextFreePack = (B: DeckRuntime, game: DeckRunLike, returnState?: string): void => {
  const key = (game.pendingFreePacks as string[]).shift()
  if (key) openBoosterPack(B, game, key, returnState || game.state)
}

export const pickFromPack = (B: DeckRuntime, game: DeckRunLike, uid: number) => {
  const L = B.text
  if (game.state !== "PACK" || !game.activePack) return { ok: false, reason: L.noPack }
  const idx = game.activePack.items.findIndex((it: { uid: number }) => it.uid === uid)
  if (idx < 0) return { ok: false, reason: L.missingCard }
  const item = game.activePack.items[idx]

  if (item.type === "Joker") {
    const extraSlot = item.edition === "negative" ? 1 : 0
    if (game.jokers.length >= game.getJokerSlots() + extraSlot)
      return { ok: false, reason: L.noJokers }
    game.jokers.push(item)
  } else if (item.type === "PlayingCard") {
    game.deck.push(item.card)
    game.notifyJokers("card_added", { count: 1 })
  } else {
    const res = B.Consumables.useConsumable(item, game, game.getSelectedCards())
    if (!res.ok) return res
    game.selectedIds = []
  }

  game.activePack.items.splice(idx, 1)
  game.activePack.remaining -= 1
  if (game.activePack.remaining <= 0 || game.activePack.items.length === 0) closeActivePack(B, game)
  return { ok: true }
}

export const skipActivePack = (B: DeckRuntime, game: DeckRunLike): void => {
  if (game.state !== "PACK" || !game.activePack) return
  game.notifyJokers("booster_skipped")
  closeActivePack(B, game)
}

export const closeActivePack = (B: DeckRuntime, game: DeckRunLike): void => {
  if (game.packTempHand) {
    game.hand = []
    game.selectedIds = []
    game.packTempHand = false
  }
  game.activePack = null
  if ((game.pendingFreePacks as string[]).length > 0) {
    openNextFreePack(B, game, String(game.packReturnState))
  } else {
    game.state = String(game.packReturnState)
  }
}
