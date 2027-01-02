import type { DeckRunLike, DeckRuntime, PlayingCard } from "../types"
import { getCardRepetitions, onBeforePlay, onScoreHandCard, onScorePlayedCard } from "./cardScoring"
import {
  getDollarBonus,
  onBlindSelected,
  onDiscard,
  onEndOfRound,
  onEvent,
  onJokerSold
} from "./lifecycle"
import { onAfterPlay, onJokerMain, onOtherJoker } from "./mainScoring"
import { getJokerDisplayStats, initJokerState, isDisabled, resolveEffective } from "./state"

export default function jokers(B: DeckRuntime): void {
  B.Jokers = {
    isDisabled,
    resolveEffective: (joker: DeckRunLike, game: DeckRunLike, visited?: Set<number>) =>
      resolveEffective(B, joker, game, visited),
    initJokerState,
    getJokerDisplayStats: (joker: DeckRunLike, game: DeckRunLike) =>
      getJokerDisplayStats(B, joker, game),
    onBeforePlay: (slotJoker: DeckRunLike, game: DeckRunLike, ctx: DeckRunLike) =>
      onBeforePlay(B, slotJoker, game, ctx),
    onAfterPlay,
    getCardRepetitions: (
      slotJoker: DeckRunLike,
      game: DeckRunLike,
      card: PlayingCard,
      area: "play" | "hand",
      ctx: DeckRunLike
    ) => getCardRepetitions(B, slotJoker, game, card, area, ctx),
    onScorePlayedCard: (
      slotJoker: DeckRunLike,
      game: DeckRunLike,
      card: PlayingCard,
      ctx: DeckRunLike
    ) => onScorePlayedCard(B, slotJoker, game, card, ctx),
    onScoreHandCard: (slotJoker: DeckRunLike, game: DeckRunLike, card: PlayingCard) =>
      onScoreHandCard(B, slotJoker, game, card),
    onJokerMain: (slotJoker: DeckRunLike, game: DeckRunLike, ctx: DeckRunLike) =>
      onJokerMain(B, slotJoker, game, ctx),
    onOtherJoker: (slotJoker: DeckRunLike, game: DeckRunLike, targetJoker: DeckRunLike) =>
      onOtherJoker(B, slotJoker, game, targetJoker),
    onDiscard: (game: DeckRunLike, discardedCards: PlayingCard[], isFirstDiscard: boolean) =>
      onDiscard(B, game, discardedCards, isFirstDiscard),
    onBlindSelected: (game: DeckRunLike) => onBlindSelected(B, game),
    onEndOfRound,
    getDollarBonus: (joker: DeckRunLike, game: DeckRunLike) => getDollarBonus(B, joker, game),
    onEvent: (game: DeckRunLike, eventName: string, payload?: DeckRunLike) =>
      onEvent(B, game, eventName, payload),
    onJokerSold: (joker: DeckRunLike, game: DeckRunLike) => onJokerSold(B, joker, game)
  }
}
