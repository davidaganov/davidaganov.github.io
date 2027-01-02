import type { DeckBonus } from "@app/composables/usePocket"
import type { DeckRunLike, DeckRuntime, PlayingCard } from "../types"

const STORAGE_KEY = "pocket.run.v1"

export const attachPocketRun = (B: DeckRuntime): void => {
  class PocketRun extends B.GameEngine {
    begin(deck = "b_red", stake = 1, seed?: string, bonuses: DeckBonus[] = []): void {
      this.startRun(deck, stake, seed)
      this.recent = []
      this.bonuses = Array.isArray(bonuses) ? bonuses.map((b) => ({ ...b })) : []
      this.applySiteBonuses(this.bonuses as DeckBonus[])
      this.startingDeckSize = (this.deck as PlayingCard[]).length
      this.resetRoundTargets()
    }

    applySiteBonuses(bonuses: DeckBonus[] = []): void {
      for (const bonus of bonuses) {
        if (!bonus) continue
        if (bonus.kind === "card" && bonus.suit && bonus.rankId) {
          const card = this.createPlayingCard(bonus.suit, bonus.rankId)
          if (bonus.enhancement) card.enhancement = bonus.enhancement
          if (bonus.edition) card.edition = bonus.edition
          if (bonus.seal) card.seal = bonus.seal
          ;(this.deck as DeckRunLike[]).push(card)
        } else if (bonus.kind === "planet" && bonus.key && B.DATA.PLANETS[bonus.key]) {
          if ((this.consumables as DeckRunLike[]).length < this.getConsumableSlots()) {
            ;(this.consumables as DeckRunLike[]).push({
              uid: this.nextUid(),
              type: "Planet",
              key: bonus.key,
              cost: 3,
              sellCost: 1
            })
          } else {
            const handType = B.DATA.PLANETS[bonus.key].config?.hand_type
            if (handType && (this.hands as Record<string, unknown>)[handType])
              this.levelUpHand(handType, 1)
          }
        } else if (bonus.kind === "tarot" && bonus.key && B.DATA.TAROTS[bonus.key]) {
          if ((this.consumables as DeckRunLike[]).length < this.getConsumableSlots()) {
            ;(this.consumables as DeckRunLike[]).push({
              uid: this.nextUid(),
              type: "Tarot",
              key: bonus.key,
              cost: 3,
              sellCost: 1
            })
          }
        } else if (bonus.kind === "joker" && bonus.key && B.DATA.JOKERS[bonus.key]) {
          if ((this.jokers as DeckRunLike[]).length < this.getJokerSlots()) {
            ;(this.jokers as DeckRunLike[]).push(
              this.createJoker({ forcedKey: bonus.key, edition: null })
            )
          }
        }
      }
    }

    replay(): void {
      this.begin(
        String(this.deckKey),
        Number(this.stakeLevel),
        undefined,
        (this.bonuses as DeckBonus[]) || []
      )
    }

    drawCards(count: number, first = false): void {
      const hand = this.hand as PlayingCard[]
      const target = hand.length + count
      super.drawCards(count, first)
      while (hand.length < target && (this.discardPile as PlayingCard[]).length) {
        const recent = (this.recent as number[]) || []
        const discard = this.discardPile as PlayingCard[]
        const older = discard.filter((c) => !recent.includes(c.uid))
        const pool = older.length ? older : discard
        this.discardPile = discard.filter((c) => !pool.includes(c))
        this.drawPile = (this.rng as DeckRunLike).shuffle(pool, `recycle${this.round}`)
        super.drawCards(target - hand.length, first)
      }
    }

    save(): void {
      try {
        if (this.state === "START") sessionStorage.removeItem(STORAGE_KEY)
        else sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this))
      } catch {
        /* storage unavailable */
      }
    }

    static restore(): PocketRun {
      try {
        const data = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null")
        if (!data || !Array.isArray(data.deck) || data.state === "HUNT") return new PocketRun()
        const game = Object.assign(new PocketRun(), data)
        if (game.currentBlind) game.currentBlind = B.DATA.BLINDS[game.currentBlind.key]
        game.rng = Object.assign(new B.SeededRNG(data.rng.seedStr), data.rng)
        const cards = new Map((game.deck as PlayingCard[]).map((c) => [c.uid, c]))
        for (const name of ["hand", "drawPile", "discardPile"]) {
          game[name] = (game[name] as PlayingCard[]).map((c) => cards.get(c.uid) ?? c)
        }
        return game
      } catch {
        return new PocketRun()
      }
    }
  }

  B.PocketRun = PocketRun
}
