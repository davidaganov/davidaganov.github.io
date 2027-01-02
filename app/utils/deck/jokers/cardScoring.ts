import type { DeckRunLike, DeckRuntime, PlayingCard } from "../types"
import { resolveEffective } from "./state"

const SUIT_MULT_JOKERS: Record<string, string> = {
  j_greedy_joker: "Diamonds",
  j_lusty_joker: "Hearts",
  j_wrathful_joker: "Spades",
  j_gluttenous_joker: "Clubs"
}

export const onBeforePlay = (
  B: DeckRuntime,
  slotJoker: DeckRunLike,
  game: DeckRunLike,
  ctx: DeckRunLike
): void => {
  const isCopy = slotJoker.key === "j_blueprint" || slotJoker.key === "j_brainstorm"
  const eff = resolveEffective(B, slotJoker, game)
  if (!eff) return
  const k = String(eff.key)

  if (k === "j_space") {
    if (game.rng.next(`space${game.ante}`) < game.getProbNumerator() / 4)
      game.levelUpHand(ctx.handName, 1)
    return
  }
  if (k === "j_dna") {
    if (game.handsPlayedThisRound === 1 && ctx.playedCards.length === 1) {
      const clone = game.clonePlayingCard(ctx.playedCards[0])
      game.deck.push(clone)
      game.hand.push(clone)
      game.notifyJokers("card_added", { count: 1 })
    }
    return
  }
  if (k === "j_vagabond") {
    if (game.dollars <= 4 && game.canAddConsumable()) {
      const t = game.createConsumable("Tarot")
      if (t) game.consumables.push(t)
    }
    return
  }
  if (k === "j_superposition") {
    if (
      ctx.parts.Straight &&
      ctx.playedCards.some((c: PlayingCard) => c.rankId === 14 && !B.Poker.isStone(c)) &&
      game.canAddConsumable()
    ) {
      const t = game.createConsumable("Tarot")
      if (t) game.consumables.push(t)
    }
    return
  }
  if (k === "j_seance") {
    if (ctx.handName === "Straight Flush" && game.canAddConsumable()) {
      const sp = game.createConsumable("Spectral")
      if (sp) game.consumables.push(sp)
    }
    return
  }
  if (k === "j_todo_list") {
    if (ctx.handName === eff.state.hand) game.dollars += 4
    return
  }

  if (isCopy) return

  if (k === "j_midas_mask") {
    for (const c of ctx.scoringCards as PlayingCard[]) {
      if (!c.debuffed && B.Poker.isFaceCard(c, game)) c.enhancement = "m_gold"
    }
  } else if (k === "j_vampire") {
    let eaten = 0
    for (const c of ctx.scoringCards as PlayingCard[]) {
      if (!c.debuffed && c.enhancement) {
        c.enhancement = null
        eaten++
      }
    }
    if (eaten > 0) eff.state.xMult = +(eff.state.xMult + eaten * 0.1).toFixed(2)
  } else if (k === "j_ride_the_bus") {
    const hasFace = ctx.scoringCards.some(
      (c: PlayingCard) => !c.debuffed && B.Poker.isFaceCard(c, game)
    )
    eff.state.mult = hasFace ? 0 : eff.state.mult + 1
  } else if (k === "j_green_joker") {
    eff.state.mult += 1
  } else if (k === "j_runner") {
    if (ctx.parts.Straight) eff.state.chips += 15
  } else if (k === "j_square") {
    if (ctx.playedCards.length === 4) eff.state.chips += 4
  } else if (k === "j_trousers") {
    if (ctx.parts["Two Pair"]) eff.state.mult += 2
  } else if (k === "j_obelisk") {
    eff.state.xMult =
      ctx.handName === game.mostPlayedHand(ctx.handName) ? 1 : +(eff.state.xMult + 0.2).toFixed(2)
  } else if (
    k === "j_sixth_sense" &&
    game.handsPlayedThisRound === 1 &&
    ctx.playedCards.length === 1 &&
    ctx.playedCards[0].rankId === 6 &&
    !B.Poker.isStone(ctx.playedCards[0])
  ) {
    ctx.destroyPlayedIds.add(ctx.playedCards[0].uid)
    if (game.canAddConsumable()) {
      const sp = game.createConsumable("Spectral")
      if (sp) game.consumables.push(sp)
    }
  }
}

export const getCardRepetitions = (
  B: DeckRuntime,
  slotJoker: DeckRunLike,
  game: DeckRunLike,
  card: PlayingCard,
  area: "play" | "hand",
  ctx: DeckRunLike
): number => {
  const eff = resolveEffective(B, slotJoker, game)
  if (!eff) return 0
  const k = String(eff.key)
  if (area === "play") {
    if (k === "j_hack" && !B.Poker.isStone(card) && card.rankId >= 2 && card.rankId <= 5) return 1
    if (k === "j_sock_and_buskin" && B.Poker.isFaceCard(card, game)) return 1
    if (k === "j_dusk" && game.handsLeft === 0) return 1
    if (k === "j_selzer" && (eff.state.handsLeft || 0) > 0) return 1
    if (k === "j_hanging_chad" && ctx.scoringCards[0] === card) return 2
  } else if (area === "hand" && k === "j_mime") {
    return 1
  }
  return 0
}

export const onScorePlayedCard = (
  B: DeckRuntime,
  slotJoker: DeckRunLike,
  game: DeckRunLike,
  card: PlayingCard,
  ctx: DeckRunLike
): DeckRunLike | null => {
  const eff = resolveEffective(B, slotJoker, game)
  if (!eff) return null
  const k = String(eff.key)
  const smeared = Boolean(game.hasJoker("j_smeared"))
  const isFace = Boolean(B.Poker.isFaceCard(card, game))
  const stone = Boolean(B.Poker.isStone(card))
  const r: DeckRunLike = {}

  if (SUIT_MULT_JOKERS[k]) {
    if (B.Poker.cardHasSuit(card, SUIT_MULT_JOKERS[k], smeared)) r.mult = 3
  } else {
    switch (k) {
      case "j_8_ball":
        if (
          !stone &&
          card.rankId === 8 &&
          game.rng.next("8ball") < game.getProbNumerator() / 4 &&
          game.canAddConsumable()
        ) {
          const t = game.createConsumable("Tarot")
          if (t) {
            game.consumables.push(t)
            r.msg = `8 Ball → ${B.DATA.TAROTS[t.key].name}`
          }
        }
        break
      case "j_fibonacci":
        if (!stone && [14, 2, 3, 5, 8].includes(card.rankId)) r.mult = 8
        break
      case "j_scary_face":
        if (isFace) r.chips = 30
        break
      case "j_even_steven":
        if (!stone && [2, 4, 6, 8, 10].includes(card.rankId)) r.mult = 4
        break
      case "j_odd_todd":
        if (!stone && [14, 3, 5, 7, 9].includes(card.rankId)) r.chips = 31
        break
      case "j_scholar":
        if (!stone && card.rankId === 14) {
          r.chips = 20
          r.mult = 4
        }
        break
      case "j_business":
        if (isFace && game.rng.next("business") < game.getProbNumerator() / 2) r.dollars = 2
        break
      case "j_hiker":
        card.permaBonus = (card.permaBonus || 0) + 5
        r.msg = "+5 Chips"
        break
      case "j_photograph": {
        const firstFace = ctx.scoringCards.find(
          (c: PlayingCard) => !c.debuffed && B.Poker.isFaceCard(c, game)
        )
        if (firstFace === card) r.xMult = 2
        break
      }
      case "j_walkie_talkie":
        if (!stone && (card.rankId === 10 || card.rankId === 4)) {
          r.chips = 10
          r.mult = 4
        }
        break
      case "j_smiley":
        if (isFace) r.mult = 5
        break
      case "j_ticket":
        if (card.enhancement === "m_gold") r.dollars = 4
        break
      case "j_rough_gem":
        if (B.Poker.cardHasSuit(card, "Diamonds", smeared)) r.dollars = 1
        break
      case "j_bloodstone":
        if (
          B.Poker.cardHasSuit(card, "Hearts", smeared) &&
          game.rng.next("bloodstone") < game.getProbNumerator() / 2
        )
          r.xMult = 1.5
        break
      case "j_arrowhead":
        if (B.Poker.cardHasSuit(card, "Spades", smeared)) r.chips = 50
        break
      case "j_onyx_agate":
        if (B.Poker.cardHasSuit(card, "Clubs", smeared)) r.mult = 7
        break
      case "j_ancient":
        if (B.Poker.cardHasSuit(card, game.roundTargets.ancientSuit, smeared)) r.xMult = 1.5
        break
      case "j_idol":
        if (
          !stone &&
          card.rank === game.roundTargets.idolRank &&
          B.Poker.cardHasSuit(card, game.roundTargets.idolSuit, smeared)
        )
          r.xMult = 2
        break
      case "j_wee":
        if (!stone && card.rankId === 2) {
          eff.state.chips = (eff.state.chips || 0) + 8
          r.msg = `Wee +8`
        }
        break
      case "j_triboulet":
        if (!stone && (card.rankId === 12 || card.rankId === 13)) r.xMult = 2
        break
    }
  }

  return Object.keys(r).length > 0 ? { ...r, name: B.DATA.JOKERS[eff.key].name } : null
}

export const onScoreHandCard = (
  B: DeckRuntime,
  slotJoker: DeckRunLike,
  game: DeckRunLike,
  card: PlayingCard
): DeckRunLike | null => {
  const eff = resolveEffective(B, slotJoker, game)
  if (!eff) return null
  const k = String(eff.key)
  const r: DeckRunLike = {}

  if (k === "j_baron" && !B.Poker.isStone(card) && card.rankId === 13) r.xMult = 1.5
  else if (k === "j_shoot_the_moon" && !B.Poker.isStone(card) && card.rankId === 12) r.mult = 13
  else if (
    k === "j_reserved_parking" &&
    B.Poker.isFaceCard(card, game) &&
    game.rng.next("parking") < game.getProbNumerator() / 2
  )
    r.dollars = 1
  else if (k === "j_raised_fist") {
    const nonStone = (game.hand as PlayingCard[]).filter((c) => !B.Poker.isStone(c))
    let minId = Infinity
    let target: PlayingCard | null = null
    for (const c of nonStone) {
      if (c.rankId <= minId) {
        minId = c.rankId
        target = c
      }
    }
    if (target === card && !card.debuffed) r.mult = ((card as DeckRunLike).nominal || 0) * 2
  }

  return Object.keys(r).length > 0 ? { ...r, name: B.DATA.JOKERS[eff.key].name } : null
}
