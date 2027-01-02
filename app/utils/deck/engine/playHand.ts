import type { DeckRunLike, DeckRuntime, PlayingCard } from "../types"

export const playSelectedHand = (B: DeckRuntime, game: DeckRunLike) => {
  const L = B.text
  if (game.state !== "PLAYING") return { ok: false, reason: L.notInRound }
  if (game.handsLeft <= 0) return { ok: false, reason: L.noHands }
  const playedCards: PlayingCard[] = game.getSelectedCards()
  if (playedCards.length === 0) return { ok: false, reason: L.chooseHand }

  game.recent = playedCards.map((c) => c.uid)
  const playedIds = new Set(playedCards.map((c) => c.uid))
  game.hand = (game.hand as PlayingCard[]).filter((c) => !playedIds.has(c.uid))
  game.selectedIds = []
  game.handsLeft -= 1
  game.handsPlayedThisRound += 1
  game.totalHandsPlayed += 1
  game.blindTriggered = false

  const evalRes = B.Poker.evaluatePokerHand(playedCards, game)
  const handName: string = evalRes.handName
  const scoringCards: PlayingCard[] = evalRes.scoringCards
  const parts = evalRes.parts

  game.hands[handName].played += 1
  game.hands[handName].playedThisRound += 1
  game.hands[handName].visible = true
  game.lastHandPlayed = handName
  for (const c of playedCards) c.playedThisAnte = true

  const ctx = {
    playedCards,
    scoringCards,
    handName,
    parts,
    log: [] as string[],
    destroyPlayedIds: new Set<number>()
  }

  const debuffCheck = B.Blinds.checkHandDebuffed(game, playedCards, handName)
  let handChips = 0
  let mult = 0
  game.steps = []
  const tick = (label: string, uid?: number | null, factor = 1, dollars = 0) =>
    game.steps.push({ label, uid, chips: handChips, mult, factor, dollars })

  if (debuffCheck.debuffed) {
    tick(debuffCheck.reason)
    for (const c of playedCards) game.discardPile.push(c)
  } else {
    for (const j of game.jokers.slice()) B.Jokers.onBeforePlay(j, game, ctx)
    B.Blinds.onHandPlayedBeforeScore(game, playedCards, handName)

    const modded = B.Blinds.modifyBaseHandScore(
      game,
      game.hands[handName].chips,
      game.hands[handName].mult
    )
    handChips = modded.chips
    mult = modded.mult
    tick(B.handName(evalRes.displayName))

    for (const card of scoringCards) {
      if (card.debuffed) {
        game.blindTriggered = true
        continue
      }
      let reps = 1 + (card.seal === "Red" ? 1 : 0)
      for (const j of game.jokers) reps += B.Jokers.getCardRepetitions(j, game, card, "play", ctx)

      for (let r = 0; r < reps; r++) {
        let cChips = B.Poker.isStone(card) ? 50 : ((card as DeckRunLike).nominal as number)
        if (card.enhancement === "m_bonus") cChips += 30
        cChips += card.permaBonus || 0
        handChips += cChips

        let cMult = card.enhancement === "m_mult" ? 4 : 0
        const cXMult = card.enhancement === "m_glass" ? 2 : 1
        let cDollars = card.seal === "Gold" ? 3 : 0
        let luckyHit = false

        if (card.enhancement === "m_lucky") {
          if (game.rng.next("lucky_m") < game.getProbNumerator() / 5) {
            cMult += 20
            luckyHit = true
          }
          if (game.rng.next("lucky_d") < game.getProbNumerator() / 15) {
            cDollars += 20
            luckyHit = true
          }
        }
        if (luckyHit) game.notifyJokers("lucky_triggered")
        if (cMult) mult += cMult
        if (cDollars) game.dollars += cDollars
        if (cXMult > 1) mult *= cXMult

        if (card.edition === "foil") handChips += 50
        else if (card.edition === "holo") mult += 10
        else if (card.edition === "polychrome") mult *= 1.5

        tick(
          game.formatCardShort(card),
          card.uid,
          cXMult * (card.edition === "polychrome" ? 1.5 : 1),
          cDollars
        )

        for (const j of game.jokers) {
          const eff = B.Jokers.onScorePlayedCard(j, game, card, ctx)
          if (!eff) continue
          if (eff.chips) handChips += eff.chips
          if (eff.mult) mult += eff.mult
          if (eff.dollars) game.dollars += eff.dollars
          if (eff.xMult) mult *= eff.xMult
          tick(eff.name, j.uid, eff.xMult || 1, eff.dollars || 0)
        }
      }
    }

    for (const card of game.hand as PlayingCard[]) {
      if (card.debuffed) continue
      let reps = 1 + (card.seal === "Red" ? 1 : 0)
      for (const j of game.jokers) reps += B.Jokers.getCardRepetitions(j, game, card, "hand", ctx)
      for (let r = 0; r < reps; r++) {
        if (card.enhancement === "m_steel") {
          mult *= 1.5
          tick(game.formatCardShort(card), card.uid, 1.5)
        }
        for (const j of game.jokers) {
          const eff = B.Jokers.onScoreHandCard(j, game, card, ctx)
          if (!eff) continue
          if (eff.mult) mult += eff.mult
          if (eff.xMult) mult *= eff.xMult
          if (eff.dollars) game.dollars += eff.dollars
          tick(eff.name, j.uid, eff.xMult || 1, eff.dollars || 0)
        }
      }
    }

    for (const j of game.jokers) {
      if (B.Jokers.isDisabled(j)) continue
      const jName = B.DATA.JOKERS[j.key].name
      if (j.edition === "foil") {
        handChips += 50
        tick(`${jName} · ${B.cards.foil?.name}`, j.uid, 1)
      } else if (j.edition === "holo") {
        mult += 10
        tick(`${jName} · ${B.cards.holo?.name}`, j.uid, 1)
      }

      const eff = B.Jokers.onJokerMain(j, game, ctx)
      if (eff) {
        if (eff.chips) handChips += eff.chips
        if (eff.mult) mult += eff.mult
        if (eff.xMult) mult *= eff.xMult
        tick(eff.name, j.uid, eff.xMult || 1, eff.dollars || 0)
      }

      for (const other of game.jokers) {
        const oj = B.Jokers.onOtherJoker(other, game, j)
        if (oj?.xMult) {
          mult *= oj.xMult
          tick(oj.name, other.uid, oj.xMult)
        }
      }

      if (j.edition === "polychrome") {
        mult *= 1.5
        tick(`${jName} · ${B.cards.polychrome?.name}`, j.uid, 1.5)
      }
    }

    if (game.usedVouchers.v_observatory) {
      for (const cons of game.consumables) {
        if (cons.type === "Planet" && B.DATA.PLANETS[cons.key].config.hand_type === handName) {
          mult *= 1.5
          tick(B.cards.v_observatory?.name || "Observatory", cons.uid, 1.5)
        }
      }
    }

    if (game.deckKey === "b_plasma") {
      const avg = Math.floor((handChips + mult) / 2)
      handChips = avg
      mult = avg
      tick(B.cards.b_plasma?.name || "Plasma")
    }

    const destroyed: Array<PlayingCard & { shattered?: boolean }> = []
    for (const c of scoringCards as Array<PlayingCard & { shattered?: boolean }>) {
      if (ctx.destroyPlayedIds.has(c.uid)) destroyed.push(c)
      else if (
        c.enhancement === "m_glass" &&
        !c.debuffed &&
        game.rng.next("glass_break") < game.getProbNumerator() / 4
      ) {
        c.shattered = true
        destroyed.push(c)
      }
    }
    if (destroyed.length > 0) game.destroyPlayingCards(destroyed)
    const destroyedIds = new Set(destroyed.map((c) => c.uid))
    for (const c of playedCards) {
      if (!destroyedIds.has(c.uid)) game.discardPile.push(c)
    }
  }

  if (game.blindTriggered) game.notifyJokers("boss_triggered")

  const handScore = Math.floor(handChips * mult)
  game.roundChips += handScore
  if (handScore > game.bestHandScore) game.bestHandScore = handScore
  game.lastScoringLog = ctx.log

  B.Jokers.onAfterPlay(game)

  if (game.roundChips >= game.blindTarget) {
    game.finishRound(true)
  } else if (game.handsLeft <= 0) {
    game.finishRound(false)
  } else {
    B.Blinds.pickCrimsonHeartJoker(game)
    if (B.Blinds.isBossActive(game) && game.currentBlind.key === "bl_serpent") {
      game.drawCards(3, false)
    } else {
      game.drawToHandSize(false)
    }
    game.sortHand()
    B.Blinds.pickCeruleanBellCard(game)
    if (game.blindState.forcedCardId) game.selectedIds = [game.blindState.forcedCardId]
  }

  return { ok: true, handScore }
}
