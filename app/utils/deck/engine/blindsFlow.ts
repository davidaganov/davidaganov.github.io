import type { BlindType, DeckRunLike, DeckRuntime, PlayingCard } from "../types"

export const setupAnteBlinds = (B: DeckRuntime, game: DeckRunLike): void => {
  game.blindStates = { Small: "Select", Big: "Upcoming", Boss: "Upcoming" }
  game.blindChoices = {
    Small: "bl_small",
    Big: "bl_big",
    Boss: B.Blinds.getNewBoss(game)
  }
  game.blindTags = {
    Small: B.Meta.pickRandomTag(game),
    Big: B.Meta.pickRandomTag(game)
  }
  game.bossRerolledThisAnte = false
  game.shop.currentAnteVoucher = null
  for (const c of game.deck as PlayingCard[]) c.playedThisAnte = false
}

export const rerollBossBlind = (B: DeckRuntime, game: DeckRunLike) => {
  const canRetcon = Boolean(game.usedVouchers.v_retcon)
  const canDC = Boolean(game.usedVouchers.v_directors_cut && !game.bossRerolledThisAnte)
  if (!canRetcon && !canDC) return { ok: false, reason: B.text.noVoucher }
  if (game.dollars - 10 < game.getBankruptLimit())
    return { ok: false, reason: `${B.text.poor} ($10)` }
  game.dollars -= 10
  game.bossRerolledThisAnte = true
  game.blindChoices.Boss = B.Blinds.getNewBoss(game)
  return { ok: true }
}

export const skipBlind = (game: DeckRunLike, blindType: BlindType): void => {
  if (game.state !== "BLIND_SELECT") return
  if (blindType !== "Small" && blindType !== "Big") return
  if (game.blindStates[blindType] !== "Select") return
  game.blindStates[blindType] = "Skipped"
  if (blindType === "Small") game.blindStates.Big = "Select"
  else if (blindType === "Big") game.blindStates.Boss = "Select"
  game.skips += 1
  game.addTag(game.blindTags[blindType])
}

export const selectBlind = (B: DeckRuntime, game: DeckRunLike, blindType: BlindType): void => {
  if (game.state !== "BLIND_SELECT" || game.blindStates[blindType] !== "Select") return
  game.round += 1
  game.currentBlindType = blindType
  const blindKey = game.blindChoices[blindType]
  game.currentBlind = B.DATA.BLINDS[blindKey]
  game.blindTarget = game.getBlindTarget(blindKey)
  game.roundChips = 0
  game.handsLeft = game.getMaxHands()
  game.discardsLeft = game.getMaxDiscards()
  game.handsPlayedThisRound = 0
  game.discardsUsedThisRound = 0
  game.tempHandSizeBonus = 0
  game.revivedThisBlind = false
  game.selectedIds = []
  game.lastScoringLog = []

  for (const h of Object.values(game.hands) as Array<{ playedThisRound: number }>) {
    h.playedThisRound = 0
  }

  B.Meta.consumeTagsByType(game, "round_start")

  for (const c of game.deck as PlayingCard[]) {
    c.debuffed = false
    c.faceDown = false
  }
  game.drawPile = game.rng.shuffle(game.deck, `shuffle_r${game.round}`)
  game.hand = []
  game.discardPile = []

  B.Blinds.applyBlindOnStart(game)
  B.Jokers.onBlindSelected(game)
  B.Blinds.updateCardDebuffs(game)

  game.drawToHandSize(true)
  game.sortHand()
  B.Blinds.pickCeruleanBellCard(game)
  if (game.blindState.forcedCardId) game.selectedIds = [game.blindState.forcedCardId]
  game.state = "PLAYING"
}

export const finishRound = (B: DeckRuntime, game: DeckRunLike, wonRound: boolean): void => {
  if (!wonRound) {
    if (!B.Jokers.onEndOfRound(game, true)) {
      game.state = "GAME_OVER"
      return
    }
  } else {
    B.Jokers.onEndOfRound(game, false)
  }

  game.totalUnusedDiscards += game.discardsLeft

  for (const c of game.hand as PlayingCard[]) {
    if (c.debuffed) continue
    let reps = 1 + (c.seal === "Red" ? 1 : 0)
    for (const j of game.jokers) reps += B.Jokers.getCardRepetitions(j, game, c, "hand", {})
    for (let r = 0; r < reps; r++) {
      if (c.enhancement === "m_gold") game.dollars += 3
      if (c.seal === "Blue" && game.canAddConsumable()) {
        const pDef = (
          Object.values(B.DATA.PLANETS) as Array<{ key: string; config: { hand_type: string } }>
        ).find((p) => p.config.hand_type === game.lastHandPlayed)
        if (pDef) game.consumables.push(game.createConsumable("Planet", pDef.key))
      }
    }
  }

  for (const j of game.jokers) j.bossDisabled = false
  game.blindState = {}
  game.hand = []
  game.drawPile = []
  game.discardPile = []

  const rows: DeckRunLike[] = []
  let total = 0

  let blindReward = wonRound ? game.currentBlind.dollars : 0
  if (game.currentBlindType === "Small" && game.modifiers.noSmallBlindReward) blindReward = 0
  rows.push({ type: "blind", key: game.currentBlind.key, wonRound, amount: blindReward })
  total += blindReward

  if (game.handsLeft > 0) {
    const amt = game.handsLeft * (game.modifiers.moneyPerHand || 1)
    rows.push({ type: "unusedHands", count: game.handsLeft, amount: amt })
    total += amt
  }
  if (game.discardsLeft > 0 && game.modifiers.moneyPerDiscard > 0) {
    const amt = game.discardsLeft * game.modifiers.moneyPerDiscard
    rows.push({ type: "unusedDiscards", count: game.discardsLeft, amount: amt })
    total += amt
  }
  for (const j of game.jokers) {
    const bonus = B.Jokers.getDollarBonus(j, game)
    if (bonus > 0) {
      rows.push({ type: "joker", key: j.key, amount: bonus })
      total += bonus
    }
  }
  const tagBonus = Number(B.Meta.consumeTagsByType(game, "eval") || 0)
  if (tagBonus) {
    rows.push({ type: "tag", key: "tag_investment", amount: tagBonus })
    total += tagBonus
  }
  if (!game.modifiers.noInterest && game.dollars >= 5) {
    const rate = game.interestAmount + game.countJoker("j_to_the_moon")
    const interest = rate * Math.min(Math.floor(game.dollars / 5), Math.floor(game.interestCap / 5))
    if (interest > 0) {
      rows.push({ type: "interest", rate, cap: game.interestCap, amount: interest })
      total += interest
    }
  }

  game.cashOutData = { rows, total }
  game.blindStates[game.currentBlindType] = "Defeated"
  if (game.currentBlindType === "Small") game.blindStates.Big = "Select"
  else if (game.currentBlindType === "Big") game.blindStates.Boss = "Select"
  else if (game.currentBlindType === "Boss") {
    if (game.deckKey === "b_anaglyph") B.Meta.addTag(game, "tag_double")
    if (game.ante === game.winAnte && !game.won) {
      game.won = true
      game.cashOutData.showVictoryAfter = true
    }
    game.ante += 1
    setupAnteBlinds(B, game)
  }

  game.resetRoundTargets()
  game.state = "CASH_OUT"
}

export const collectCashOut = (game: DeckRunLike): void => {
  if (game.state !== "CASH_OUT" || !game.cashOutData) return
  game.dollars += game.cashOutData.total
  const showVictory = Boolean(game.cashOutData.showVictoryAfter)
  game.cashOutData = null
  if (showVictory) game.state = "VICTORY"
  else game.enterShop()
}

export const reviveBlind = (B: DeckRuntime, game: DeckRunLike): { ok: boolean } => {
  if (game.state !== "GAME_OVER" || game.revivedThisBlind) return { ok: false }
  game.revivedThisBlind = true
  game.handsLeft = 2
  game.selectedIds = []

  if (game.drawPile.length === 0 && game.hand.length === 0 && game.discardPile.length > 0) {
    game.drawPile = game.rng.shuffle(game.discardPile, `revive_r${game.round}`)
    game.discardPile = []
  }

  game.drawToHandSize(false)
  game.sortHand()
  B.Blinds.pickCeruleanBellCard(game)
  if (game.blindState?.forcedCardId) game.selectedIds = [game.blindState.forcedCardId]
  game.state = "PLAYING"
  return { ok: true }
}
