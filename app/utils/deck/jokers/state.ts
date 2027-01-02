import type { DeckRunLike, DeckRuntime } from "../types"

export const isDisabled = (j: DeckRunLike): boolean =>
  Boolean(j.debuffed || j.bossDisabled || j.perishableDead)

export const resolveEffective = (
  B: DeckRuntime,
  joker: DeckRunLike | null | undefined,
  game: DeckRunLike,
  visited?: Set<number>
): DeckRunLike | null => {
  if (!joker || isDisabled(joker)) return null
  const seen = visited || new Set<number>()
  if (seen.has(joker.uid)) return null
  seen.add(joker.uid)

  if (joker.key === "j_blueprint") {
    const idx = game.jokers.indexOf(joker)
    const right = idx >= 0 ? game.jokers[idx + 1] : null
    if (!right || !B.DATA.JOKERS[right.key]?.blueprintCompat) return null
    return resolveEffective(B, right, game, seen)
  }
  if (joker.key === "j_brainstorm") {
    const left = game.jokers[0]
    if (!left || left === joker || !B.DATA.JOKERS[left.key]?.blueprintCompat) return null
    return resolveEffective(B, left, game, seen)
  }
  return joker
}

const INITIAL_STATES: Record<string, () => Record<string, unknown>> = {
  j_ceremonial: () => ({ mult: 0 }),
  j_loyalty_card: () => ({ remaining: 5 }),
  j_ride_the_bus: () => ({ mult: 0 }),
  j_runner: () => ({ chips: 0 }),
  j_ice_cream: () => ({ chips: 100 }),
  j_constellation: () => ({ xMult: 1 }),
  j_green_joker: () => ({ mult: 0 }),
  j_red_card: () => ({ mult: 0 }),
  j_madness: () => ({ xMult: 1 }),
  j_square: () => ({ chips: 0 }),
  j_vampire: () => ({ xMult: 1 }),
  j_hologram: () => ({ xMult: 1 }),
  j_rocket: () => ({ dollars: 1 }),
  j_obelisk: () => ({ xMult: 1 }),
  j_turtle_bean: () => ({ hSize: 5 }),
  j_lucky_cat: () => ({ xMult: 1 }),
  j_flash: () => ({ mult: 0 }),
  j_popcorn: () => ({ mult: 20 }),
  j_trousers: () => ({ mult: 0 }),
  j_ramen: () => ({ xMult: 2 }),
  j_selzer: () => ({ handsLeft: 10 }),
  j_castle: () => ({ chips: 0 }),
  j_campfire: () => ({ xMult: 1 }),
  j_glass: () => ({ xMult: 1 }),
  j_wee: () => ({ chips: 0 }),
  j_hit_the_road: () => ({ xMult: 1 }),
  j_invisible: () => ({ rounds: 0 }),
  j_caino: () => ({ xMult: 1 }),
  j_yorick: () => ({ xMult: 1, discardsLeft: 23 })
}

export const initJokerState = (joker: DeckRunLike, game?: DeckRunLike): void => {
  const k = String(joker.key)
  joker.state = INITIAL_STATES[k] ? INITIAL_STATES[k]!() : {}
  if (k === "j_todo_list") {
    joker.state.hand = game ? game.pickRandomVisibleHand("todo") : "High Card"
  }
}

export const getJokerDisplayStats = (
  B: DeckRuntime,
  joker: DeckRunLike,
  game: DeckRunLike
): string => {
  const L = B.text
  const k = String(joker.key)
  const s = (joker.state || {}) as Record<string, number | string>

  switch (k) {
    case "j_stencil": {
      const empty = Math.max(
        1,
        game.getJokerSlots() -
          game.jokers.length +
          game.jokers.filter((x: { key: string }) => x.key === "j_stencil").length
      )
      return `×${empty} ${L.mult}`
    }
    case "j_ceremonial":
    case "j_ride_the_bus":
    case "j_green_joker":
    case "j_red_card":
    case "j_flash":
    case "j_popcorn":
    case "j_trousers":
      return `+${s.mult || 0} ${L.mult}`
    case "j_loyalty_card":
      return s.remaining === 0 ? `×4 ${L.ready}` : `${L.handsLeft}: ${s.remaining}`
    case "j_steel_joker": {
      const cnt = game.deck.filter(
        (c: { enhancement?: string }) => c.enhancement === "m_steel"
      ).length
      return `×${(1 + cnt * 0.2).toFixed(1)} ${L.mult}`
    }
    case "j_abstract":
      return `+${game.jokers.length * 3} ${L.mult}`
    case "j_runner":
    case "j_ice_cream":
    case "j_square":
    case "j_castle":
    case "j_wee":
      return (
        `+${s.chips || 0} ${L.chips}` +
        (k === "j_castle" ? ` (${L.suits[game.roundTargets.castleSuit]})` : "")
      )
    case "j_blue_joker":
      return `+${game.drawPile.length * 2} ${L.chips}`
    case "j_constellation":
    case "j_madness":
    case "j_vampire":
    case "j_hologram":
    case "j_obelisk":
    case "j_lucky_cat":
    case "j_ramen":
    case "j_campfire":
    case "j_glass":
    case "j_hit_the_road":
    case "j_caino":
      return `×${Number(s.xMult || 1).toFixed(2)} ${L.mult}`
    case "j_yorick":
      return `×${Number(s.xMult || 1).toFixed(0)} (${s.discardsLeft} ${L.discards})`
    case "j_todo_list":
      return `${L.hand}: ${B.handName(String(s.hand || "High Card"))}`
    case "j_cloud_9":
      return `+$${game.deck.filter((c: DeckRunLike) => c.rankId === 9 && !B.Poker.isStone(c)).length}`
    case "j_rocket":
      return `+$${s.dollars || 1}/${L.perRound}`
    case "j_turtle_bean":
      return `+${s.hSize || 0} ${L.handSize}`
    case "j_erosion":
      return `+${Math.max(0, (game.startingDeckSize - game.deck.length) * 4)} ${L.mult}`
    case "j_mail":
      return `${L.rankName}: ${B.rankName(game.roundTargets.mailRank)}`
    case "j_fortune_teller":
      return `+${game.tarotsUsed} ${L.mult}`
    case "j_stone":
      return `+${game.deck.filter((c: { enhancement?: string }) => c.enhancement === "m_stone").length * 25} ${L.chips}`
    case "j_bull":
      return `+${Math.max(0, game.dollars * 2)} ${L.chips}`
    case "j_selzer":
      return `${L.handsLeft}: ${s.handsLeft}`
    case "j_swashbuckler": {
      const val = game.jokers
        .filter((x: DeckRunLike) => x !== joker)
        .reduce((a: number, b: { sellCost: number }) => a + b.sellCost, 0)
      return `+${val} ${L.mult}`
    }
    case "j_throwback":
      return `×${(1 + game.skips * 0.25).toFixed(2)} ${L.mult}`
    case "j_ancient":
      return `${L.suitName}: ${L.suits[game.roundTargets.ancientSuit]}`
    case "j_idol":
      return `${B.rankName(game.roundTargets.idolRank)} ${L.suits[game.roundTargets.idolSuit]}`
    case "j_invisible":
      return `${L.rounds}: ${s.rounds || 0}/2`
    case "j_satellite":
      return `+$${Object.keys(game.uniquePlanetsUsed).length}`
    case "j_drivers_license": {
      const enh = game.deck.filter((c: { enhancement?: string }) => Boolean(c.enhancement)).length
      return enh >= 16 ? `×3 (${enh}/16)` : `×1 (${enh}/16)`
    }
    case "j_bootstraps":
      return `+${Math.max(0, Math.floor(game.dollars / 5) * 2)} ${L.mult}`
    case "j_egg":
      return `${L.sale}: $${joker.sellCost}`
    case "j_blueprint":
    case "j_brainstorm": {
      const t = resolveEffective(B, joker, game)
      return t ? `→ ${B.DATA.JOKERS[t.key].name}` : String(L.noTarget)
    }
    default:
      return ""
  }
}
