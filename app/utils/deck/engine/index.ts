import type { BlindType, DeckRunLike, DeckRuntime, PlayingCard, SuitName } from "../types"
import {
  collectCashOut,
  finishRound,
  rerollBossBlind,
  reviveBlind,
  selectBlind,
  setupAnteBlinds,
  skipBlind
} from "./blindsFlow"
import {
  clonePlayingCard,
  createConsumable,
  createJoker,
  createPlayingCard,
  formatCardShort,
  getItemName,
  isKeyOwnedOrShown,
  pollEdition,
  recalcCardCost
} from "./cards"
import { resetEngineDefaults } from "./defaults"
import { discardSelected, moveItem, sortHand } from "./handActions"
import {
  closeActivePack,
  openBoosterPack,
  openNextFreePack,
  openShopBooster,
  pickFromPack,
  skipActivePack
} from "./packs"
import { playSelectedHand } from "./playHand"
import { attachPocketRun } from "./pocketRun"
import {
  buyShopCard,
  enterShop,
  generateShopCard,
  redeemVoucher,
  rerollShop,
  sellConsumable,
  sellJoker,
  updateRerollCost,
  useOwnedConsumable
} from "./shop"

export default function engine(B: DeckRuntime): void {
  class GameEngine {
    [key: string]: unknown
    _uid = 1
    state = "START"
    logs: string[] = []
    lastScoringLog: string[] = []

    constructor() {
      this.resetToDefaults()
    }

    nextUid(): number {
      return this._uid++
    }

    log(msg: string): void {
      this.logs.unshift(msg)
      if (this.logs.length > 60) this.logs.length = 60
    }

    resetToDefaults(): void {
      resetEngineDefaults(B, this)
    }

    startRun(deckKey?: string, stakeLevel?: number, seedStr?: string): void {
      this.resetToDefaults()
      this.rng = new B.SeededRNG(seedStr || undefined)
      B.Meta.applyStake(this, stakeLevel || 1)
      B.Meta.applyDeck(this, deckKey || "b_red")
      B.Meta.buildStartingDeck(this)
      this.resetRoundTargets()
      this.setupAnteBlinds()
      this.state = "BLIND_SELECT"
      this.logs = []
      this.lastScoringLog = []
    }

    hasJoker(key: string): boolean {
      return (this.jokers as DeckRunLike[]).some((j) => j.key === key && !B.Jokers.isDisabled(j))
    }

    countJoker(key: string): number {
      return (this.jokers as DeckRunLike[]).filter((j) => j.key === key && !B.Jokers.isDisabled(j))
        .length
    }

    getProbNumerator(): number {
      return Math.pow(2, this.countJoker("j_oops"))
    }

    getBankruptLimit(): number {
      return this.hasJoker("j_credit_card") ? -20 : 0
    }

    getJokerSlots(): number {
      return (
        Number(this.baseJokerSlots) +
        (this.jokers as DeckRunLike[]).filter((j) => j.edition === "negative").length
      )
    }

    getConsumableSlots(): number {
      return (
        Number(this.baseConsumableSlots) +
        (this.consumables as DeckRunLike[]).filter((c) => c.edition === "negative").length
      )
    }

    canAddConsumable(allowReplaceOne = false): boolean {
      return (
        (this.consumables as DeckRunLike[]).length - (allowReplaceOne ? 1 : 0) <
        this.getConsumableSlots()
      )
    }

    getMaxHands(): number {
      return Math.max(1, Number(this.baseHands) - this.countJoker("j_troubadour"))
    }

    getMaxDiscards(): number {
      return Math.max(
        0,
        Number(this.baseDiscards) +
          this.countJoker("j_drunkard") +
          this.countJoker("j_merry_andy") * 3
      )
    }

    getHandSize(): number {
      let s =
        Number(this.baseHandSize) +
        Number(this.tempHandSizeBonus) +
        Number((this.blindState as DeckRunLike)?.tempHandSizeMod || 0)
      s += this.countJoker("j_juggler") + this.countJoker("j_troubadour") * 2
      s -= this.countJoker("j_merry_andy") + this.countJoker("j_stuntman") * 2
      for (const j of this.jokers as DeckRunLike[]) {
        if (j.key === "j_turtle_bean" && !B.Jokers.isDisabled(j)) s += j.state.hSize || 0
      }
      return Math.max(1, s)
    }

    getBlindTarget(blindKey: string): number {
      const b = B.DATA.BLINDS[blindKey]
      const base = B.Blinds.getBlindAmount(this.ante, (this.modifiers as DeckRunLike).scaling)
      return Math.floor(
        base * (b ? b.mult : 1) * ((this.modifiers as DeckRunLike).anteScaling || 1)
      )
    }

    mostPlayedHand(excludeTieBonusKey?: string): string {
      let best = "High Card"
      let maxPlayed = -1
      const hands = this.hands as Record<string, { played: number }>
      for (const h of B.DATA.POKER_HANDS) {
        const p = hands[h.key]!.played - (excludeTieBonusKey === h.key ? 1 : 0)
        if (p > maxPlayed) {
          maxPlayed = p
          best = h.key
        }
      }
      return best
    }

    pickRandomVisibleHand(rngKey?: string): string {
      const hands = this.hands as Record<string, { visible: boolean }>
      const vis = (B.DATA.POKER_HANDS as Array<{ key: string }>)
        .filter((h) => hands[h.key]!.visible)
        .map((h) => h.key)
      return (this.rng as DeckRunLike).pick(vis, rngKey || "hand") || "High Card"
    }

    levelUpHand(handName: string, delta: number): void {
      const h = (this.hands as Record<string, DeckRunLike>)[handName]
      if (!h) return
      h.level = Math.max(1, h.level + delta)
      const base = (B.DATA.POKER_HANDS as DeckRunLike[]).find((x) => x.key === handName)!
      h.chips = base.chips + (h.level - 1) * base.lChips
      h.mult = base.mult + (h.level - 1) * base.lMult
    }

    resetRoundTargets(): void {
      const targets = this.roundTargets as DeckRunLike
      const nonStone = (this.deck as PlayingCard[]).filter((c) => !B.Poker.isStone(c))
      const rng = this.rng as DeckRunLike
      if (nonStone.length > 0) {
        const ic = rng.pick(nonStone, `idol${this.ante}`)
        targets.idolRank = ic.rank
        targets.idolSuit = ic.suit
        targets.mailRank = rng.pick(nonStone, `mail${this.ante}`).rank
        targets.castleSuit = rng.pick(nonStone, `castle${this.ante}`).suit
      }
      const otherSuits = (B.DATA.SUITS as string[]).filter((s) => s !== targets.ancientSuit)
      targets.ancientSuit = rng.pick(otherSuits, `ancient${this.ante}`) || "Spades"
    }

    createPlayingCard = (suit: SuitName, rankId: number) => createPlayingCard(B, this, suit, rankId)
    clonePlayingCard = (c: PlayingCard) => clonePlayingCard(this, c)
    formatCardShort = (c: PlayingCard) => formatCardShort(B, c)
    getItemName = (item: DeckRunLike | null) => getItemName(B, this, item)
    recalcCardCost = (item: DeckRunLike | null) => recalcCardCost(B, this, item)
    recalcAllShopCosts = () => {
      const shop = this.shop as {
        cards: DeckRunLike[]
        vouchers: DeckRunLike[]
        boosters: DeckRunLike[]
      }
      for (const item of [...shop.cards, ...shop.vouchers, ...shop.boosters])
        this.recalcCardCost(item)
    }
    pollEdition = (rngKey: string, mod?: number, noNeg?: boolean, guaranteed?: boolean) =>
      pollEdition(this, rngKey, mod, noNeg, guaranteed)
    isKeyOwnedOrShown = (key: string, extraExclude?: Set<string>) =>
      isKeyOwnedOrShown(this, key, extraExclude)
    createJoker = (opts?: DeckRunLike) => createJoker(B, this, opts)
    cloneJoker = (other: DeckRunLike, stripNegative?: boolean) => {
      const clone: DeckRunLike = {
        ...other,
        uid: this.nextUid(),
        edition: stripNegative && other.edition === "negative" ? null : other.edition,
        state: JSON.parse(JSON.stringify(other.state || {}))
      }
      this.recalcCardCost(clone)
      return clone
    }
    createConsumable = (
      type: "Tarot" | "Planet" | "Spectral",
      forcedKey?: string | null,
      excludeKeys?: Set<string>
    ) => createConsumable(B, this, type, forcedKey, excludeKeys)

    removeJoker(joker: DeckRunLike): void {
      const list = this.jokers as DeckRunLike[]
      const idx = list.indexOf(joker)
      if (idx >= 0) list.splice(idx, 1)
    }

    destroyPlayingCards(cards: PlayingCard[]): void {
      if (!cards?.length) return
      const ids = new Set(cards.map((c) => c.uid))
      this.deck = (this.deck as PlayingCard[]).filter((c) => !ids.has(c.uid))
      this.hand = (this.hand as PlayingCard[]).filter((c) => !ids.has(c.uid))
      this.drawPile = (this.drawPile as PlayingCard[]).filter((c) => !ids.has(c.uid))
      this.discardPile = (this.discardPile as PlayingCard[]).filter((c) => !ids.has(c.uid))
      this.selectedIds = (this.selectedIds as number[]).filter((id) => !ids.has(id))
      this.notifyJokers("card_destroyed", { cards })
    }

    notifyJokers = (eventName: string, payload?: DeckRunLike) =>
      B.Jokers.onEvent(this, eventName, payload)
    addTag = (tagKey: string) => {
      B.Meta.addTag(this, tagKey)
      if ((this.pendingFreePacks as string[]).length > 0 && this.state === "BLIND_SELECT") {
        this.openNextFreePack("BLIND_SELECT")
      }
    }

    setupAnteBlinds = () => setupAnteBlinds(B, this)
    rerollBossBlind = () => rerollBossBlind(B, this)
    skipBlind = (blindType: BlindType) => skipBlind(this, blindType)
    selectBlind = (blindType: BlindType) => selectBlind(B, this, blindType)
    reviveBlind = () => reviveBlind(B, this)

    drawCards(count: number, isFirstHand = false): void {
      const pile = this.drawPile as PlayingCard[]
      const hand = this.hand as PlayingCard[]
      for (let i = 0; i < count && pile.length > 0; i++) {
        const c = pile.pop()!
        c.faceDown = B.Blinds.shouldDrawFaceDown(this, c, isFirstHand)
        hand.push(c)
      }
    }

    drawToHandSize = (isFirstHand = false) => {
      const need = this.getHandSize() - (this.hand as PlayingCard[]).length
      if (need > 0) this.drawCards(need, isFirstHand)
    }

    sortHand = (mode?: string) => sortHand(this, mode)
    toggleSelectCard = (uid: number) => {
      if ((this.blindState as DeckRunLike)?.forcedCardId === uid) return
      const sel = this.selectedIds as number[]
      const idx = sel.indexOf(uid)
      if (idx >= 0) sel.splice(idx, 1)
      else if (sel.length < 5) sel.push(uid)
    }
    moveCardInHand = (uid: number, dir: number) => moveItem(this.hand as DeckRunLike[], uid, dir)
    moveJoker = (uid: number, dir: number) => moveItem(this.jokers as DeckRunLike[], uid, dir)
    getSelectedCards = (): PlayingCard[] => {
      const set = new Set(this.selectedIds as number[])
      return (this.hand as PlayingCard[]).filter((c) => set.has(c.uid))
    }
    previewSelectedHand = () => {
      const sel = this.getSelectedCards()
      if (sel.length === 0) return null
      const ev = B.Poker.evaluatePokerHand(sel, this)
      const h = (this.hands as Record<string, DeckRunLike>)[ev.handName]!
      return {
        handName: ev.handName,
        displayName: ev.displayName,
        level: h.level,
        chips: h.chips,
        mult: h.mult
      }
    }
    discardSelected = () => discardSelected(B, this)
    playSelectedHand = () => playSelectedHand(B, this)
    finishRound = (wonRound: boolean) => finishRound(B, this, wonRound)
    collectCashOut = () => collectCashOut(this)
    continueEndless = () => {
      if (this.state === "VICTORY") this.enterShop()
    }
    enterShop = () => enterShop(B, this)
    generateShopCard = () => generateShopCard(B, this)
    updateRerollCost = (skipIncrement = false) => updateRerollCost(this, skipIncrement)
    rerollShop = () => rerollShop(B, this)
    buyShopCard = (uid: number, buyAndUse = false) => buyShopCard(B, this, uid, buyAndUse)
    redeemVoucher = (uid: number) => redeemVoucher(B, this, uid)
    openShopBooster = (uid: number) => openShopBooster(B, this, uid)
    openNextFreePack = (returnState?: string) => openNextFreePack(B, this, returnState)
    openBoosterPack = (boosterKey: string, returnState?: string) =>
      openBoosterPack(B, this, boosterKey, returnState)
    pickFromPack = (uid: number) => pickFromPack(B, this, uid)
    skipActivePack = () => skipActivePack(B, this)
    closeActivePack = () => closeActivePack(B, this)
    exitShop = () => {
      if (this.state !== "SHOP") return
      this.notifyJokers("shop_exit")
      this.state = "BLIND_SELECT"
    }
    sellJoker = (uid: number) => sellJoker(B, this, uid)
    sellConsumable = (uid: number) => sellConsumable(B, this, uid)
    useOwnedConsumable = (uid: number) => useOwnedConsumable(B, this, uid)
  }

  B.GameEngine = GameEngine
  attachPocketRun(B)
}
