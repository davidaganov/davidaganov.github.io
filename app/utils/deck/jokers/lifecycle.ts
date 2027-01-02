import type { DeckRunLike, DeckRuntime, PlayingCard } from "../types"
import { isDisabled, resolveEffective } from "./state"

export const onDiscard = (
  B: DeckRuntime,
  game: DeckRunLike,
  discardedCards: PlayingCard[],
  isFirstDiscard: boolean
): PlayingCard[] => {
  const destroyed: PlayingCard[] = []
  for (const slotJoker of game.jokers.slice() as DeckRunLike[]) {
    const isCopy = slotJoker.key === "j_blueprint" || slotJoker.key === "j_brainstorm"
    const eff = resolveEffective(B, slotJoker, game)
    if (!eff) continue
    const k = String(eff.key)

    if (k === "j_burnt" && isFirstDiscard) {
      const evalRes = B.Poker.evaluatePokerHand(discardedCards, game)
      if (evalRes.handName) game.levelUpHand(evalRes.handName, 1)
    } else if (k === "j_faceless") {
      if (discardedCards.filter((c) => B.Poker.isFaceCard(c, game)).length >= 3) game.dollars += 5
    } else if (k === "j_mail") {
      const cnt = discardedCards.filter(
        (c) => !B.Poker.isStone(c) && c.rank === game.roundTargets.mailRank
      ).length
      if (cnt > 0) game.dollars += cnt * 5
    }

    if (isCopy) continue

    if (k === "j_green_joker") {
      eff.state.mult = Math.max(0, eff.state.mult - 1)
    } else if (k === "j_trading" && isFirstDiscard && discardedCards.length === 1) {
      destroyed.push(discardedCards[0]!)
      game.dollars += 3
    } else if (k === "j_ramen") {
      eff.state.xMult = +(eff.state.xMult - discardedCards.length * 0.01).toFixed(2)
      if (eff.state.xMult <= 1) game.removeJoker(eff)
    } else if (k === "j_castle") {
      const smeared = Boolean(game.hasJoker("j_smeared"))
      const cnt = discardedCards.filter((c) =>
        B.Poker.cardHasSuit(c, game.roundTargets.castleSuit, smeared)
      ).length
      if (cnt > 0) eff.state.chips += cnt * 3
    } else if (k === "j_hit_the_road") {
      const cnt = discardedCards.filter((c) => !B.Poker.isStone(c) && c.rankId === 11).length
      if (cnt > 0) eff.state.xMult = +(eff.state.xMult + cnt * 0.5).toFixed(2)
    } else if (k === "j_yorick") {
      eff.state.discardsLeft -= discardedCards.length
      while (eff.state.discardsLeft <= 0) {
        eff.state.xMult += 1
        eff.state.discardsLeft += 23
      }
    }
  }
  return destroyed
}

export const onBlindSelected = (B: DeckRuntime, game: DeckRunLike): void => {
  for (const slotJoker of game.jokers.slice() as DeckRunLike[]) {
    if (!game.jokers.includes(slotJoker)) continue
    const isCopy = slotJoker.key === "j_blueprint" || slotJoker.key === "j_brainstorm"
    const eff = resolveEffective(B, slotJoker, game)
    if (!eff) continue
    const k = String(eff.key)

    if (k === "j_marble") {
      const c = game.createPlayingCard("Spades", 2)
      c.enhancement = "m_stone"
      game.deck.push(c)
      game.drawPile.push(c)
      game.notifyJokers("card_added", { count: 1 })
    } else if (k === "j_burglar") {
      game.handsLeft += 3
      game.discardsLeft = 0
    } else if (k === "j_riff_raff") {
      for (let i = 0; i < 2; i++) {
        if (game.jokers.length < game.getJokerSlots()) {
          const nj = game.createJoker({ forceRarity: 1, noStickers: true })
          if (nj) game.jokers.push(nj)
        }
      }
    } else if (k === "j_certificate") {
      const c = game.createPlayingCard(
        game.rng.pick(B.DATA.SUITS, "cert"),
        game.rng.pick(B.DATA.RANKS, "cert").id
      )
      c.seal = game.rng.pick(["Gold", "Red", "Blue", "Purple"], "cert")
      game.deck.push(c)
      game.hand.push(c)
      game.notifyJokers("card_added", { count: 1 })
    } else if (k === "j_cartomancer" && game.canAddConsumable()) {
      const t = game.createConsumable("Tarot")
      if (t) game.consumables.push(t)
    }

    if (isCopy) continue

    if (k === "j_ceremonial") {
      const idx = game.jokers.indexOf(eff)
      const right = game.jokers[idx + 1]
      if (right && !right.eternal) {
        eff.state.mult += right.sellCost * 2
        game.removeJoker(right)
      }
    } else if (k === "j_madness" && game.currentBlind && !game.currentBlind.boss) {
      eff.state.xMult = +(eff.state.xMult + 0.5).toFixed(2)
      const destructible = game.jokers.filter((x: DeckRunLike) => x !== eff && !x.eternal)
      if (destructible.length > 0) {
        game.removeJoker(game.rng.pick(destructible, `madness${game.round}`))
      }
    }
  }
}

export const onEndOfRound = (game: DeckRunLike, isLossCheck: boolean): boolean => {
  let saved = false
  const toRemove: DeckRunLike[] = []

  for (const j of game.jokers.slice() as DeckRunLike[]) {
    if (isDisabled(j)) continue
    const k = String(j.key)

    if (isLossCheck && k === "j_mr_bones") {
      if (game.roundChips >= game.blindTarget * 0.25) {
        saved = true
        toRemove.push(j)
      }
      continue
    }

    if (k === "j_gros_michel" && game.rng.next("gros") < game.getProbNumerator() / 6) {
      toRemove.push(j)
      game.poolFlags.gros_michel_extinct = true
    } else if (k === "j_cavendish" && game.rng.next("cavendish") < game.getProbNumerator() / 1000) {
      toRemove.push(j)
    } else if (k === "j_egg") {
      j.extraValue = (j.extraValue || 0) + 3
      game.recalcCardCost(j)
    } else if (k === "j_gift") {
      for (const x of [...game.jokers, ...game.consumables]) {
        x.extraValue = (x.extraValue || 0) + 1
        game.recalcCardCost(x)
      }
    } else if (k === "j_turtle_bean") {
      j.state.hSize -= 1
      if (j.state.hSize <= 0) toRemove.push(j)
    } else if (k === "j_popcorn") {
      j.state.mult -= 4
      if (j.state.mult <= 0) toRemove.push(j)
    } else if (k === "j_invisible") {
      j.state.rounds = Math.min(2, (j.state.rounds || 0) + 1)
    } else if (k === "j_hit_the_road") {
      j.state.xMult = 1
    } else if (k === "j_todo_list") {
      j.state.hand = game.pickRandomVisibleHand(`todo${game.round}`)
    } else if (k === "j_rocket" && game.currentBlind?.boss) {
      j.state.dollars += 2
    } else if (k === "j_campfire" && game.currentBlind?.boss) {
      j.state.xMult = 1
    }
  }

  for (const r of toRemove) game.removeJoker(r)

  if (!isLossCheck || saved) {
    for (const j of game.jokers as DeckRunLike[]) {
      if (j.rental) game.dollars -= 3
      if (j.perishable && !j.perishableDead) {
        j.perishableLeft -= 1
        if (j.perishableLeft <= 0) j.perishableDead = true
      }
    }
  }
  return saved
}

export const getDollarBonus = (B: DeckRuntime, joker: DeckRunLike, game: DeckRunLike): number => {
  if (isDisabled(joker)) return 0
  const k = String(joker.key)
  if (k === "j_golden") return 4
  if (k === "j_rocket") return joker.state.dollars || 1
  if (k === "j_cloud_9")
    return game.deck.filter((c: PlayingCard) => c.rankId === 9 && !B.Poker.isStone(c)).length
  if (k === "j_satellite") return Object.keys(game.uniquePlanetsUsed).length
  if (k === "j_delayed_grat") return game.discardsUsedThisRound === 0 ? game.discardsLeft * 2 : 0
  return 0
}

export const onEvent = (
  B: DeckRuntime,
  game: DeckRunLike,
  eventName: string,
  payload?: DeckRunLike
): void => {
  for (const slotJoker of game.jokers.slice() as DeckRunLike[]) {
    const isCopy = slotJoker.key === "j_blueprint" || slotJoker.key === "j_brainstorm"
    const eff = resolveEffective(B, slotJoker, game)
    if (!eff) continue
    const k = String(eff.key)

    if (eventName === "shop_exit" && k === "j_perkeo") {
      if (game.consumables.length > 0) {
        const target = game.rng.pick(game.consumables, `perkeo${game.round}`)
        game.consumables.push({ ...target, uid: game.nextUid(), edition: "negative" })
      }
      continue
    }
    if (eventName === "booster_opened" && k === "j_hallucination") {
      if (game.rng.next("hallucination") < game.getProbNumerator() / 2 && game.canAddConsumable()) {
        const t = game.createConsumable("Tarot")
        if (t) game.consumables.push(t)
      }
      continue
    }
    if (eventName === "boss_triggered" && k === "j_matador") {
      game.dollars += 8
      continue
    }

    if (isCopy) continue

    if (eventName === "planet_used" && k === "j_constellation") {
      eff.state.xMult = +(eff.state.xMult + 0.1).toFixed(2)
    } else if (eventName === "card_added" && k === "j_hologram") {
      eff.state.xMult = +(eff.state.xMult + ((payload?.count as number) || 1) * 0.25).toFixed(2)
    } else if (eventName === "booster_skipped" && k === "j_red_card") {
      eff.state.mult += 3
    } else if (eventName === "reroll" && k === "j_flash") {
      eff.state.mult += 2
    } else if (eventName === "card_sold" && k === "j_campfire") {
      eff.state.xMult = +(eff.state.xMult + 0.25).toFixed(2)
    } else if (eventName === "card_destroyed") {
      const cards = (payload?.cards || []) as Array<PlayingCard & { shattered?: boolean }>
      if (k === "j_caino") {
        eff.state.xMult += cards.filter((c) => B.Poker.isFaceCard(c, game)).length
      } else if (k === "j_glass") {
        const shattered = cards.filter((c) => c.shattered).length
        if (shattered > 0) eff.state.xMult = +(eff.state.xMult + shattered * 0.75).toFixed(2)
      }
    } else if (eventName === "lucky_triggered" && k === "j_lucky_cat") {
      eff.state.xMult = +(eff.state.xMult + 0.25).toFixed(2)
    }
  }
}

export const onJokerSold = (B: DeckRuntime, joker: DeckRunLike, game: DeckRunLike): void => {
  if (isDisabled(joker)) return
  if (joker.key === "j_luchador" && B.Blinds.isBossActive(game)) {
    B.Blinds.disableCurrentBoss(game)
  } else if (joker.key === "j_diet_cola") {
    game.addTag("tag_double")
  } else if (joker.key === "j_invisible" && (joker.state.rounds || 0) >= 2) {
    const others = game.jokers.filter((x: DeckRunLike) => x !== joker)
    if (others.length > 0) {
      game.jokers.push(game.cloneJoker(game.rng.pick(others, `invis${game.round}`), true))
    }
  }
}
