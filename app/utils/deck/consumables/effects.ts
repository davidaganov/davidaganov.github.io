import type { DeckRunLike, DeckRuntime, PlayingCard, SealKey } from "../types"

const SEAL_SPECTRAL: Record<string, SealKey> = {
  c_talisman: "Gold",
  c_deja_vu: "Red",
  c_trance: "Blue",
  c_medium: "Purple"
}

export const applyTarot = (
  B: DeckRuntime,
  item: DeckRunLike,
  game: DeckRunLike,
  sel: PlayingCard[]
): void => {
  const k = String(item.key)
  const cfg = B.DATA.TAROTS[k]?.config || {}
  game.tarotsUsed += 1
  if (k !== "c_fool") game.lastTarotPlanet = { type: "Tarot", key: k }

  if (k === "c_fool") {
    const last = game.lastTarotPlanet
    if (last && game.canAddConsumable(true)) {
      const created = game.createConsumable(last.type, last.key)
      if (created) game.consumables.push(created)
    }
  } else if (cfg.mod_conv?.startsWith("m_")) {
    for (const c of sel) c.enhancement = cfg.mod_conv
  } else if (cfg.suit_conv) {
    for (const c of sel) c.suit = cfg.suit_conv
  } else if (k === "c_high_priestess" || k === "c_emperor") {
    const kind = k === "c_high_priestess" ? "Planet" : "Tarot"
    for (let i = 0; i < 2; i++) {
      if (game.canAddConsumable(i === 0 && !item.fromPack)) {
        const created = game.createConsumable(kind)
        if (created) game.consumables.push(created)
      }
    }
  } else if (k === "c_hermit") {
    game.dollars += Math.max(0, Math.min(20, game.dollars))
  } else if (k === "c_temperance") {
    const total = Math.min(
      50,
      game.jokers.reduce((a: number, j: { sellCost: number }) => a + j.sellCost, 0)
    )
    game.dollars += total
  } else if (k === "c_wheel_of_fortune") {
    if (game.rng.next("wheel_tarot") < game.getProbNumerator() / 4) {
      const pick = game.rng.pick(
        game.jokers.filter((j: { edition?: string | null }) => !j.edition),
        "wheel_target"
      )
      if (pick) {
        pick.edition = game.pollEdition("wheel_ed", 1, true, true)
        game.recalcCardCost(pick)
      }
    }
  } else if (k === "c_strength") {
    for (const c of sel) {
      const nextId = c.rankId === 14 ? 2 : c.rankId + 1
      const rObj = B.DATA.RANKS.find((r: { id: number }) => r.id === nextId)
      if (rObj) {
        c.rankId = rObj.id
        c.rank = rObj.rank
        ;(c as DeckRunLike).nominal = rObj.nominal
      }
    }
  } else if (k === "c_hanged_man") {
    game.destroyPlayingCards(sel)
  } else if (k === "c_death") {
    const ordered = sel.slice().sort((a, b) => game.hand.indexOf(a) - game.hand.indexOf(b))
    const [left, right] = ordered
    if (left && right) {
      left.suit = right.suit
      left.rankId = right.rankId
      left.rank = right.rank
      ;(left as DeckRunLike).nominal = (right as DeckRunLike).nominal
      left.enhancement = right.enhancement
      left.edition = right.edition
      left.seal = right.seal
      left.permaBonus = right.permaBonus || 0
    }
  } else if (k === "c_judgement") {
    const j = game.createJoker({ noStickers: true })
    if (j) game.jokers.push(j)
  }
}

export const applySpectral = (
  B: DeckRuntime,
  item: DeckRunLike,
  game: DeckRunLike,
  sel: PlayingCard[]
): void => {
  const k = String(item.key)
  const enhKeys = Object.keys(B.DATA.ENHANCEMENTS)

  if (k === "c_familiar" || k === "c_grim" || k === "c_incantation") {
    const victim = game.rng.pick(game.hand, k + game.round)
    if (victim) game.destroyPlayingCards([victim])
    const count = k === "c_familiar" ? 3 : k === "c_grim" ? 2 : 4
    const allowedRanks =
      k === "c_familiar" ? [11, 12, 13] : k === "c_grim" ? [14] : [2, 3, 4, 5, 6, 7, 8, 9, 10]
    for (let i = 0; i < count; i++) {
      const card = game.createPlayingCard(
        game.rng.pick(B.DATA.SUITS, `${k}s${i}`),
        game.rng.pick(allowedRanks, k + i)
      )
      card.enhancement = game.rng.pick(enhKeys, `${k}e${i}`)
      game.deck.push(card)
      game.hand.push(card)
    }
    game.notifyJokers("card_added", { count })
  } else if (SEAL_SPECTRAL[k] && sel[0]) {
    sel[0].seal = SEAL_SPECTRAL[k]
  } else if (k === "c_aura" && sel[0]) {
    sel[0].edition = game.pollEdition("aura", 1, true, true)
  } else if (k === "c_wraith") {
    const j = game.createJoker({ forceRarity: 3, noStickers: true })
    if (j) game.jokers.push(j)
    game.dollars = 0
  } else if (k === "c_sigil") {
    const suit = game.rng.pick(B.DATA.SUITS, `sigil${game.round}`)
    for (const c of game.hand) c.suit = suit
  } else if (k === "c_ouija") {
    const rObj = game.rng.pick(B.DATA.RANKS, `ouija${game.round}`)
    for (const c of game.hand) {
      c.rankId = rObj.id
      c.rank = rObj.rank
      c.nominal = rObj.nominal
    }
    game.baseHandSize = Math.max(1, game.baseHandSize - 1)
  } else if (k === "c_ectoplasm") {
    const pick = game.rng.pick(
      game.jokers.filter((j: { edition?: string | null }) => !j.edition),
      "ecto"
    )
    if (pick) {
      pick.edition = "negative"
      game.recalcCardCost(pick)
      game.baseHandSize = Math.max(1, game.baseHandSize - game.ectoMinus)
      game.ectoMinus += 1
    }
  } else if (k === "c_immolate") {
    const victims = game.rng.shuffle(game.hand, "immolate").slice(0, 5)
    game.destroyPlayingCards(victims)
    game.dollars += 20
  } else if (k === "c_ankh") {
    const pick = game.rng.pick(game.jokers, "ankh")
    for (const r of game.jokers.filter((j: { eternal?: boolean }) => j !== pick && !j.eternal))
      game.removeJoker(r)
    if (pick && game.jokers.length < game.getJokerSlots()) {
      game.jokers.push(game.cloneJoker(pick, true))
    }
  } else if (k === "c_hex") {
    const pick = game.rng.pick(
      game.jokers.filter((j: { edition?: string | null }) => !j.edition),
      "hex"
    )
    if (pick) {
      pick.edition = "polychrome"
      game.recalcCardCost(pick)
      for (const r of game.jokers.filter((j: { eternal?: boolean }) => j !== pick && !j.eternal))
        game.removeJoker(r)
    }
  } else if (k === "c_cryptid" && sel[0]) {
    for (let i = 0; i < 2; i++) {
      const clone = game.clonePlayingCard(sel[0])
      game.deck.push(clone)
      game.hand.push(clone)
    }
    game.notifyJokers("card_added", { count: 2 })
  } else if (k === "c_soul") {
    const leg = game.createJoker({ legendary: true, noStickers: true })
    if (leg) game.jokers.push(leg)
  } else if (k === "c_black_hole") {
    for (const h of B.DATA.POKER_HANDS) game.levelUpHand(h.key, 1)
  }
}
