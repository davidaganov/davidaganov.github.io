import type { DeckRunLike, DeckRuntime, PlayingCard } from "../types"

const SUIT_ORDER: Record<string, number> = { Spades: 0, Hearts: 1, Clubs: 2, Diamonds: 3 }

export const sortHand = (game: DeckRunLike, mode?: string): void => {
  if (mode) game.sortMode = mode
  ;(game.hand as PlayingCard[]).sort((a, b) => {
    if (game.sortMode === "suit") {
      const diff = (SUIT_ORDER[a.suit] ?? 0) - (SUIT_ORDER[b.suit] ?? 0)
      return diff !== 0 ? diff : b.rankId - a.rankId
    }
    return b.rankId !== a.rankId
      ? b.rankId - a.rankId
      : (SUIT_ORDER[a.suit] ?? 0) - (SUIT_ORDER[b.suit] ?? 0)
  })
}

export const moveItem = (list: DeckRunLike[], uid: number, dir: number): void => {
  const idx = list.findIndex((item) => item.uid === uid)
  const next = idx + dir
  if (idx < 0 || next < 0 || next >= list.length) return
  const tmp = list[idx]
  list[idx] = list[next]!
  list[next] = tmp!
}

export const discardSelected = (B: DeckRuntime, game: DeckRunLike) => {
  const L = B.text
  if (game.state !== "PLAYING") return { ok: false, reason: L.notInRound }
  if (game.discardsLeft <= 0) return { ok: false, reason: L.noDiscards }
  const sel: PlayingCard[] = game.getSelectedCards()
  if (sel.length === 0) return { ok: false, reason: L.chooseDiscards }

  const isFirstDiscard = game.discardsUsedThisRound === 0
  game.discardsLeft -= 1
  game.discardsUsedThisRound += 1
  game.recent = sel.map((c) => c.uid)

  const selIds = new Set(sel.map((c) => c.uid))
  game.hand = (game.hand as PlayingCard[]).filter((c) => !selIds.has(c.uid))
  game.selectedIds = []

  for (const c of sel) {
    if (!c.debuffed && c.seal === "Purple" && game.canAddConsumable()) {
      const t = game.createConsumable("Tarot")
      if (t) game.consumables.push(t)
    }
  }

  const destroyedByJokers: PlayingCard[] = B.Jokers.onDiscard(game, sel, isFirstDiscard)
  const destroyedSet = new Set(destroyedByJokers.map((c) => c.uid))
  if (destroyedByJokers.length > 0) game.destroyPlayingCards(destroyedByJokers)
  for (const c of sel) {
    if (!destroyedSet.has(c.uid)) game.discardPile.push(c)
  }

  if (B.Blinds.isBossActive(game) && game.currentBlind.key === "bl_serpent") {
    game.drawCards(3, false)
    game.blindTriggered = true
  } else {
    game.drawToHandSize(false)
  }
  sortHand(game)
  B.Blinds.pickCeruleanBellCard(game)
  if (game.blindState.forcedCardId) game.selectedIds = [game.blindState.forcedCardId]
  return { ok: true }
}
