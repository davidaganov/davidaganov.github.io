import type { DeckRunLike, DeckRuntime, PlayingCard } from "./types"

const ANTE_AMOUNTS: Record<number, readonly number[]> = {
  1: [300, 800, 2000, 5000, 11000, 20000, 35000, 50000],
  2: [300, 900, 2600, 8000, 20000, 36000, 60000, 100000],
  3: [300, 1000, 3200, 9000, 25000, 60000, 110000, 200000]
}

const SUIT_DEBUFF_BLIND: Record<string, string> = {
  bl_club: "Clubs",
  bl_goad: "Spades",
  bl_window: "Diamonds",
  bl_head: "Hearts"
}

export default function blinds(B: DeckRuntime): void {
  const L = B.text

  const getBlindAmount = (ante: number, scalingLevel?: number): number => {
    const arr = ANTE_AMOUNTS[scalingLevel || 1] || ANTE_AMOUNTS[1]!
    if (ante < 1) return 100
    if (ante <= 8) return arr[ante - 1]!
    const c = ante - 8
    let amount = Math.floor(arr[7]! * Math.pow(1.6 + Math.pow(0.75 * c, 1 + 0.2 * c), c))
    if (Number.isFinite(amount) && amount > 100) {
      const mag = Math.pow(10, Math.floor(Math.log10(amount) - 1))
      amount -= amount % mag
    }
    return amount
  }

  const getNewBoss = (game: DeckRunLike): string => {
    const ante = Number(game.ante)
    const winAnte = Number(game.winAnte || 8)
    const isShowdown = ante >= 2 && ante % winAnte === 0
    const eligible: string[] = []

    for (const key of Object.keys(B.DATA.BLINDS)) {
      const b = B.DATA.BLINDS[key]
      if (!b.boss) continue
      if (isShowdown ? b.boss.showdown : !b.boss.showdown && b.boss.min <= Math.max(1, ante)) {
        eligible.push(key)
      }
    }

    let minUse = Infinity
    for (const k of eligible) minUse = Math.min(minUse, game.bossesUsed[k] || 0)
    const filtered = eligible.filter((k) => (game.bossesUsed[k] || 0) <= minUse)
    const chosen: string = game.rng.pick(filtered, "boss") || "bl_hook"
    game.bossesUsed[chosen] = (game.bossesUsed[chosen] || 0) + 1
    return chosen
  }

  const isBossActive = (game: DeckRunLike): boolean =>
    Boolean(game.currentBlind?.boss && !game.blindDisabled)

  const pickCrimsonHeartJoker = (game: DeckRunLike) => {
    if (!isBossActive(game) || game.currentBlind.key !== "bl_final_heart") return
    for (const j of game.jokers) j.bossDisabled = false
    if (game.jokers.length === 0) return
    const prev = game.blindState.disabledJokerId
    const pool =
      game.jokers.length > 1
        ? game.jokers.filter((j: { uid: number }) => j.uid !== prev)
        : game.jokers
    const chosen = game.rng.pick(pool, `crimson${game.round}`)
    if (chosen) {
      chosen.bossDisabled = true
      game.blindState.disabledJokerId = chosen.uid
    }
  }

  const updateCardDebuffs = (game: DeckRunLike) => {
    const allCards: PlayingCard[] = [
      ...game.deck,
      ...game.drawPile,
      ...game.hand,
      ...game.discardPile
    ]
    const active = isBossActive(game)
    const key: string | null = active ? game.currentBlind.key : null
    const smeared = Boolean(game.hasJoker("j_smeared"))
    const suitTarget = key ? SUIT_DEBUFF_BLIND[key] : undefined

    for (const c of allCards) {
      c.debuffed = false
      if (!active || !key) continue
      if (suitTarget && (c.enhancement === "m_wild" || B.Poker.cardHasSuit(c, suitTarget, smeared)))
        c.debuffed = true
      else if (key === "bl_plant" && B.Poker.isFaceCard(c, game)) c.debuffed = true
      else if (key === "bl_pillar" && c.playedThisAnte) c.debuffed = true
      else if (key === "bl_final_leaf" && !game.blindState.soldJokerThisBlind) c.debuffed = true
    }
  }

  const applyBlindOnStart = (game: DeckRunLike) => {
    game.blindDisabled = false
    game.blindTriggered = false
    game.blindState = {
      handsPlayedThisBlind: {},
      onlyHandType: null,
      soldJokerThisBlind: false,
      forcedCardId: null,
      disabledJokerId: null,
      flippedJokers: false,
      tempHandSizeMod: 0
    }
    if (!isBossActive(game)) return
    if (game.hasJoker("j_chicot")) {
      game.blindDisabled = true
      return
    }
    const key = game.currentBlind.key
    if (key === "bl_manacle") game.blindState.tempHandSizeMod = -1
    else if (key === "bl_water") {
      game.discardsLeft = 0
      game.blindTriggered = true
    } else if (key === "bl_needle") {
      game.handsLeft = 1
      game.blindTriggered = true
    } else if (key === "bl_final_acorn" && game.jokers.length > 0) {
      game.jokers = game.rng.shuffle(game.jokers, `acorn${game.ante}`)
      game.blindState.flippedJokers = true
      game.blindTriggered = true
    } else if (key === "bl_final_heart" && game.jokers.length > 0) {
      pickCrimsonHeartJoker(game)
    }
    updateCardDebuffs(game)
  }

  const pickCeruleanBellCard = (game: DeckRunLike) => {
    if (
      !isBossActive(game) ||
      game.currentBlind.key !== "bl_final_bell" ||
      game.hand.length === 0
    ) {
      game.blindState.forcedCardId = null
      return
    }
    const stillInHand = game.hand.find((c: PlayingCard) => c.uid === game.blindState.forcedCardId)
    if (!stillInHand) {
      const c = game.rng.pick(game.hand, `bell${game.round}`)
      game.blindState.forcedCardId = c ? c.uid : null
    }
  }

  const checkHandDebuffed = (game: DeckRunLike, playedCards: PlayingCard[], handName: string) => {
    if (!isBossActive(game)) return { debuffed: false, reason: "" }
    const key = game.currentBlind.key
    if (key === "bl_psychic" && playedCards.length < 5) {
      game.blindTriggered = true
      return { debuffed: true, reason: `${B.cards.bl_psychic?.name}: ${L.psychic}` }
    }
    if (key === "bl_eye" && game.blindState.handsPlayedThisBlind[handName]) {
      game.blindTriggered = true
      return {
        debuffed: true,
        reason: `${B.cards.bl_eye?.name}: ${L.eye} (${B.handName(handName)})`
      }
    }
    if (
      key === "bl_mouth" &&
      game.blindState.onlyHandType &&
      game.blindState.onlyHandType !== handName
    ) {
      game.blindTriggered = true
      return {
        debuffed: true,
        reason: `${B.cards.bl_mouth?.name}: ${L.mouth} «${B.handName(game.blindState.onlyHandType)}»`
      }
    }
    return { debuffed: false, reason: "" }
  }

  const onHandPlayedBeforeScore = (
    game: DeckRunLike,
    playedCards: PlayingCard[],
    handName: string
  ) => {
    if (!isBossActive(game)) return
    const key = game.currentBlind.key
    if (key === "bl_eye") game.blindState.handsPlayedThisBlind[handName] = true
    if (key === "bl_mouth" && !game.blindState.onlyHandType) game.blindState.onlyHandType = handName
    if (key === "bl_ox" && handName === game.mostPlayedHand()) {
      game.dollars = 0
      game.blindTriggered = true
    }
    if (key === "bl_arm") {
      const h = game.hands[handName]
      if (h && h.level > 1) {
        game.levelUpHand(handName, -1)
        game.blindTriggered = true
      }
    }
    if (key === "bl_tooth") {
      game.dollars -= playedCards.length
      game.blindTriggered = true
    }
    if (key === "bl_hook") {
      for (let i = 0; i < 2 && game.hand.length > 0; i++) {
        const idx = Math.floor(game.rng.next(`hook${game.round}`) * game.hand.length)
        game.discardPile.push(game.hand.splice(idx, 1)[0])
        game.blindTriggered = true
      }
    }
  }

  const modifyBaseHandScore = (game: DeckRunLike, chips: number, mult: number) => {
    if (!isBossActive(game) || game.currentBlind.key !== "bl_flint") return { chips, mult }
    game.blindTriggered = true
    return {
      chips: Math.max(1, Math.floor(chips / 2 + 0.5)),
      mult: Math.max(1, Math.floor(mult / 2 + 0.5))
    }
  }

  const shouldDrawFaceDown = (game: DeckRunLike, card: PlayingCard, isFirstHand: boolean) => {
    if (!isBossActive(game)) return false
    const key = game.currentBlind.key
    if (key === "bl_house" && isFirstHand) return true
    if (key === "bl_fish" && game.handsPlayedThisRound > 0) return true
    if (key === "bl_mark" && B.Poker.isFaceCard(card, game)) return true
    return key === "bl_wheel" && game.rng.next(`wheel${game.round}`) < game.getProbNumerator() / 7
  }

  const disableCurrentBoss = (game: DeckRunLike) => {
    game.blindDisabled = true
    if (game.blindState) {
      game.blindState.tempHandSizeMod = 0
      game.blindState.flippedJokers = false
      game.blindState.forcedCardId = null
      game.blindState.disabledJokerId = null
    }
    for (const j of game.jokers) j.bossDisabled = false
    updateCardDebuffs(game)
  }

  B.Blinds = {
    getBlindAmount,
    getNewBoss,
    isBossActive,
    applyBlindOnStart,
    pickCrimsonHeartJoker,
    pickCeruleanBellCard,
    updateCardDebuffs,
    checkHandDebuffed,
    onHandPlayedBeforeScore,
    modifyBaseHandScore,
    shouldDrawFaceDown,
    disableCurrentBoss
  }
}
