import type { DeckRunLike, DeckRuntime } from "../types"

export const resetEngineDefaults = (B: DeckRuntime, game: DeckRunLike): void => {
  game.rng = new B.SeededRNG()
  game.deckKey = "b_red"
  game.stakeLevel = 1
  game.ante = 1
  game.winAnte = 3
  game.won = false
  game.round = 0
  game.skips = 0
  game.dollars = 4
  game.baseHands = 4
  game.baseDiscards = 3
  game.baseHandSize = 8
  game.baseJokerSlots = 5
  game.baseConsumableSlots = 2
  game.baseRerollCost = 5
  game.tempRerollBase = null
  game.rerollCostIncrease = 0
  game.rerollCost = 5
  game.freeRerolls = 0
  game.shopCardSlots = 2
  game.discountPercent = 0
  game.editionRate = 1
  game.interestCap = 25
  game.interestAmount = 1
  game.ectoMinus = 1
  game.firstShopBuffoonGiven = false
  game.shopRates = { joker: 20, tarot: 4, planet: 4, playingCard: 0, spectral: 0 }
  game.modifiers = {
    scaling: 1,
    anteScaling: 1,
    noSmallBlindReward: false,
    enableEternals: false,
    enablePerishables: false,
    enableRentals: false,
    noInterest: false,
    moneyPerHand: 1,
    moneyPerDiscard: 0
  }
  const hands: Record<string, DeckRunLike> = {}
  for (const h of B.DATA.POKER_HANDS) {
    hands[h.key] = {
      key: h.key,
      level: 1,
      chips: h.chips,
      mult: h.mult,
      lChips: h.lChips,
      lMult: h.lMult,
      visible: h.visible,
      played: 0,
      playedThisRound: 0
    }
  }
  game.hands = hands
  game.deck = []
  game.startingDeckSize = 52
  game.drawPile = []
  game.hand = []
  game.discardPile = []
  game.selectedIds = []
  game.sortMode = "rank"
  game.jokers = []
  game.consumables = []
  game.tags = []
  game.pendingFreePacks = []
  game.usedVouchers = {}
  game.poolFlags = {}
  game.bossesUsed = {}
  game.tarotsUsed = 0
  game.uniquePlanetsUsed = {}
  game.lastTarotPlanet = null
  game.lastHandPlayed = "High Card"
  game.totalHandsPlayed = 0
  game.totalUnusedDiscards = 0
  game.bestHandScore = 0
  game.roundTargets = {
    idolRank: "Ace",
    idolSuit: "Spades",
    mailRank: "Ace",
    ancientSuit: "Spades",
    castleSuit: "Spades"
  }
  game.blindStates = { Small: "Select", Big: "Upcoming", Boss: "Upcoming" }
  game.blindChoices = { Small: "bl_small", Big: "bl_big", Boss: "bl_hook" }
  game.blindTags = { Small: "tag_investment", Big: "tag_charm" }
  game.bossRerolledThisAnte = false
  game.currentBlindType = null
  game.currentBlind = null
  game.blindTarget = 300
  game.roundChips = 0
  game.handsLeft = 4
  game.discardsLeft = 3
  game.handsPlayedThisRound = 0
  game.discardsUsedThisRound = 0
  game.tempHandSizeBonus = 0
  game.blindDisabled = false
  game.blindTriggered = false
  game.revivedThisBlind = false
  game.blindState = {}
  game.cashOutData = null
  game.shop = { cards: [], vouchers: [], boosters: [], currentAnteVoucher: null }
  game.activePack = null
  game.packReturnState = "SHOP"
  game.packTempHand = false
}
