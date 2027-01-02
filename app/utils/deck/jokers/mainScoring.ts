import type { DeckRunLike, DeckRuntime, PlayingCard } from "../types"
import { isDisabled, resolveEffective } from "./state"

const PART_MULT: Record<string, [string, number]> = {
  j_jolly: ["Pair", 8],
  j_zany: ["Three of a Kind", 12],
  j_mad: ["Two Pair", 10],
  j_crazy: ["Straight", 12],
  j_droll: ["Flush", 10]
}

const PART_CHIPS: Record<string, [string, number]> = {
  j_sly: ["Pair", 50],
  j_wily: ["Three of a Kind", 100],
  j_clever: ["Two Pair", 80],
  j_devious: ["Straight", 100],
  j_crafty: ["Flush", 80]
}

const PART_XMULT: Record<string, [string, number]> = {
  j_duo: ["Pair", 2],
  j_trio: ["Three of a Kind", 3],
  j_family: ["Four of a Kind", 4],
  j_order: ["Straight", 3],
  j_tribe: ["Flush", 2]
}

const STATE_MULT_KEYS = new Set([
  "j_ceremonial",
  "j_ride_the_bus",
  "j_green_joker",
  "j_red_card",
  "j_flash",
  "j_popcorn",
  "j_trousers"
])

const STATE_CHIPS_KEYS = new Set(["j_runner", "j_ice_cream", "j_square", "j_castle", "j_wee"])

const STATE_XMULT_KEYS = new Set([
  "j_constellation",
  "j_madness",
  "j_vampire",
  "j_hologram",
  "j_obelisk",
  "j_lucky_cat",
  "j_ramen",
  "j_campfire",
  "j_glass",
  "j_hit_the_road",
  "j_caino",
  "j_yorick"
])

const checkFlowerPot = (B: DeckRuntime, cards: PlayingCard[], smeared: boolean): boolean => {
  if (cards.length < 4) return false
  const suits = B.DATA.SUITS as string[]
  const used = new Set<number>()
  const dfs = (sIdx: number): boolean => {
    if (sIdx === suits.length) return true
    for (let i = 0; i < cards.length; i++) {
      if (used.has(i)) continue
      if (B.Poker.cardHasSuit(cards[i], suits[sIdx], smeared)) {
        used.add(i)
        if (dfs(sIdx + 1)) return true
        used.delete(i)
      }
    }
    return false
  }
  return dfs(0)
}

export const onJokerMain = (
  B: DeckRuntime,
  slotJoker: DeckRunLike,
  game: DeckRunLike,
  ctx: DeckRunLike
): DeckRunLike | null => {
  const eff = resolveEffective(B, slotJoker, game)
  if (!eff) return null
  const k = String(eff.key)
  const s = (eff.state || {}) as Record<string, number>
  const r: DeckRunLike = {}

  if (PART_MULT[k]) {
    if (ctx.parts[PART_MULT[k]![0]]) r.mult = PART_MULT[k]![1]
  } else if (PART_CHIPS[k]) {
    if (ctx.parts[PART_CHIPS[k]![0]]) r.chips = PART_CHIPS[k]![1]
  } else if (PART_XMULT[k]) {
    if (ctx.parts[PART_XMULT[k]![0]]) r.xMult = PART_XMULT[k]![1]
  } else if (STATE_MULT_KEYS.has(k)) {
    if ((s.mult || 0) > 0) r.mult = s.mult
  } else if (STATE_CHIPS_KEYS.has(k)) {
    if ((s.chips || 0) > 0) r.chips = s.chips
  } else if (STATE_XMULT_KEYS.has(k)) {
    if ((s.xMult || 1) > 1) r.xMult = s.xMult
  } else {
    switch (k) {
      case "j_joker":
        r.mult = 4
        break
      case "j_half":
        if (ctx.playedCards.length <= 3) r.mult = 20
        break
      case "j_stencil": {
        const empty = Math.max(
          1,
          game.getJokerSlots() -
            game.jokers.length +
            game.jokers.filter((x: { key: string }) => x.key === "j_stencil").length
        )
        if (empty > 1) r.xMult = empty
        break
      }
      case "j_banner":
        if (game.discardsLeft > 0) r.chips = game.discardsLeft * 30
        break
      case "j_mystic_summit":
        if (game.discardsLeft === 0) r.mult = 15
        break
      case "j_loyalty_card":
        if (s.remaining === 0) r.xMult = 4
        break
      case "j_misprint":
        r.mult = game.rng.int(0, 23, "misprint")
        break
      case "j_steel_joker": {
        const cnt = game.deck.filter((c: PlayingCard) => c.enhancement === "m_steel").length
        if (cnt > 0) r.xMult = +(1 + cnt * 0.2).toFixed(2)
        break
      }
      case "j_abstract":
        r.mult = game.jokers.length * 3
        break
      case "j_gros_michel":
        r.mult = 15
        break
      case "j_supernova":
        r.mult = game.hands[ctx.handName].played
        break
      case "j_blackboard": {
        const smeared = Boolean(game.hasJoker("j_smeared"))
        const ok = (game.hand as PlayingCard[]).every(
          (c) =>
            B.Poker.cardHasSuit(c, "Spades", smeared) || B.Poker.cardHasSuit(c, "Clubs", smeared)
        )
        if (ok) r.xMult = 3
        break
      }
      case "j_blue_joker":
        if (game.drawPile.length > 0) r.chips = game.drawPile.length * 2
        break
      case "j_cavendish":
        r.xMult = 3
        break
      case "j_card_sharp":
        if (game.hands[ctx.handName].playedThisRound > 1) r.xMult = 3
        break
      case "j_erosion": {
        const diff = game.startingDeckSize - game.deck.length
        if (diff > 0) r.mult = diff * 4
        break
      }
      case "j_fortune_teller":
        if (game.tarotsUsed > 0) r.mult = game.tarotsUsed
        break
      case "j_stone": {
        const cnt = game.deck.filter((c: PlayingCard) => c.enhancement === "m_stone").length
        if (cnt > 0) r.chips = cnt * 25
        break
      }
      case "j_bull":
        if (game.dollars > 0) r.chips = game.dollars * 2
        break
      case "j_acrobat":
        if (game.handsLeft === 0) r.xMult = 3
        break
      case "j_swashbuckler": {
        const val = game.jokers
          .filter((x: DeckRunLike) => x !== eff)
          .reduce((a: number, b: { sellCost: number }) => a + b.sellCost, 0)
        if (val > 0) r.mult = val
        break
      }
      case "j_throwback": {
        const xm = +(1 + game.skips * 0.25).toFixed(2)
        if (xm > 1) r.xMult = xm
        break
      }
      case "j_flower_pot": {
        const smeared = Boolean(game.hasJoker("j_smeared"))
        const sc = (ctx.scoringCards as PlayingCard[]).filter(
          (c) => !c.debuffed && !B.Poker.isStone(c)
        )
        if (checkFlowerPot(B, sc, smeared)) r.xMult = 3
        break
      }
      case "j_seeing_double": {
        const smeared = Boolean(game.hasJoker("j_smeared"))
        const sc = (ctx.scoringCards as PlayingCard[]).filter(
          (c) => !c.debuffed && !B.Poker.isStone(c)
        )
        const hasClub = sc.some((c) => B.Poker.cardHasSuit(c, "Clubs", smeared))
        const hasOther = sc.some(
          (c) =>
            B.Poker.cardHasSuit(c, "Hearts", smeared) ||
            B.Poker.cardHasSuit(c, "Diamonds", smeared) ||
            B.Poker.cardHasSuit(c, "Spades", smeared)
        )
        if (hasClub && hasOther && sc.length >= 2) r.xMult = 2
        break
      }
      case "j_stuntman":
        r.chips = 250
        break
      case "j_drivers_license": {
        const enh = game.deck.filter((c: PlayingCard) => Boolean(c.enhancement)).length
        if (enh >= 16) r.xMult = 3
        break
      }
      case "j_bootstraps": {
        const m = Math.floor(game.dollars / 5) * 2
        if (m > 0) r.mult = m
        break
      }
    }
  }

  return Object.keys(r).length > 0 ? { ...r, name: B.DATA.JOKERS[eff.key].name } : null
}

export const onAfterPlay = (game: DeckRunLike): void => {
  const toRemove: DeckRunLike[] = []
  for (const j of game.jokers as DeckRunLike[]) {
    if (isDisabled(j)) continue
    if (j.key === "j_ice_cream") {
      j.state.chips -= 5
      if (j.state.chips <= 0) toRemove.push(j)
    } else if (j.key === "j_selzer") {
      j.state.handsLeft -= 1
      if (j.state.handsLeft <= 0) toRemove.push(j)
    } else if (j.key === "j_loyalty_card") {
      j.state.remaining = j.state.remaining === 0 ? 5 : j.state.remaining - 1
    }
  }
  for (const r of toRemove) game.removeJoker(r)
}

export const onOtherJoker = (
  B: DeckRuntime,
  slotJoker: DeckRunLike,
  game: DeckRunLike,
  targetJoker: DeckRunLike
): DeckRunLike | null => {
  const eff = resolveEffective(B, slotJoker, game)
  if (!eff || eff.key !== "j_baseball") return null
  if (B.DATA.JOKERS[targetJoker.key]?.rarity === 2) {
    return { xMult: 1.5, name: B.cards.j_baseball?.name }
  }
  return null
}
