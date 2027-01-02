import type { DeckRunLike, DeckRuntime, PlayingCard, SuitName } from "./types"

const HAND_ORDER = [
  "Flush Five",
  "Flush House",
  "Five of a Kind",
  "Straight Flush",
  "Four of a Kind",
  "Full House",
  "Flush",
  "Straight",
  "Three of a Kind",
  "Two Pair",
  "Pair",
  "High Card"
] as const

export default function poker(B: DeckRuntime): void {
  const isStone = (card: PlayingCard) => card.enhancement === "m_stone"
  const isWild = (card: PlayingCard) => card.enhancement === "m_wild" && !card.debuffed

  const cardHasSuit = (card: PlayingCard, suit: SuitName | string, smeared: boolean): boolean => {
    if (isStone(card)) return false
    if (isWild(card) || card.suit === suit) return true
    if (!smeared) return false
    const isRed = (s: string) => s === "Hearts" || s === "Diamonds"
    const isBlack = (s: string) => s === "Spades" || s === "Clubs"
    return (isRed(card.suit) && isRed(suit)) || (isBlack(card.suit) && isBlack(suit))
  }

  const isFaceCard = (card: PlayingCard, game?: DeckRunLike): boolean => {
    if (isStone(card)) return false
    if (game?.hasJoker("j_pareidolia")) return true
    return card.rankId === 11 || card.rankId === 12 || card.rankId === 13
  }

  const getFlush = (
    cards: PlayingCard[],
    fourFingers: boolean,
    smeared: boolean
  ): PlayingCard[] | null => {
    const req = fourFingers ? 4 : 5
    if (cards.length < req) return null
    for (const suit of B.DATA.SUITS as SuitName[]) {
      const matched = cards.filter((c) => cardHasSuit(c, suit, smeared))
      if (matched.length >= req) return matched
    }
    return null
  }

  const getStraight = (
    cards: PlayingCard[],
    fourFingers: boolean,
    shortcut: boolean
  ): PlayingCard[] | null => {
    const req = fourFingers ? 4 : 5
    const nonStone = cards.filter((c) => !isStone(c))
    if (nonStone.length < req) return null

    const byRank: Record<number, PlayingCard[]> = {}
    for (const c of nonStone) {
      ;(byRank[c.rankId] ||= []).push(c)
    }

    const maxGap = shortcut ? 2 : 1
    const ranksDesc = [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
    const present = ranksDesc.filter((r) => (r === 1 ? byRank[14] : byRank[r]))

    let bestChain: number[] | null = null
    const dfs = (idx: number, chain: number[]) => {
      if (bestChain && chain.length + (present.length - idx) < req) return
      if (chain.length >= req && (!bestChain || chain.length > bestChain.length)) {
        bestChain = chain.slice()
      }
      if (idx >= present.length) return
      const last = chain[chain.length - 1]!
      for (let i = idx; i < present.length; i++) {
        const nextR = present[i]!
        const diff = last - nextR
        if (diff >= 1 && diff <= maxGap) {
          if (nextR === 1 && chain.includes(14)) continue
          chain.push(nextR)
          dfs(i + 1, chain)
          chain.pop()
        }
      }
    }

    for (let i = 0; i < present.length; i++) {
      dfs(i + 1, [present[i]!])
      if (bestChain && (bestChain as number[]).length >= 5) break
    }

    if (!bestChain) return null
    const usedIds = new Set((bestChain as number[]).map((r) => (r === 1 ? 14 : r)))
    return nonStone.filter((c) => usedIds.has(c.rankId))
  }

  const getSameRankGroups = (cards: PlayingCard[]): PlayingCard[][] => {
    const groups: Record<number, PlayingCard[]> = {}
    for (const c of cards) {
      if (isStone(c)) continue
      ;(groups[c.rankId] ||= []).push(c)
    }
    return Object.values(groups).sort((a, b) =>
      b.length !== a.length ? b.length - a.length : b[0]!.rankId - a[0]!.rankId
    )
  }

  const evaluatePokerHand = (cards: PlayingCard[], game?: DeckRunLike) => {
    const fourFingers = Boolean(game?.hasJoker("j_four_fingers"))
    const shortcut = Boolean(game?.hasJoker("j_shortcut"))
    const smeared = Boolean(game?.hasJoker("j_smeared"))
    const splash = Boolean(game?.hasJoker("j_splash"))

    const results: Record<string, PlayingCard[] | null> = Object.fromEntries(
      HAND_ORDER.map((k) => [k, null])
    )

    if (!cards || cards.length === 0) {
      return { handName: "", displayName: "", scoringCards: [] as PlayingCard[], parts: results }
    }

    const flush = getFlush(cards, fourFingers, smeared)
    const straight = getStraight(cards, fourFingers, shortcut)
    const groups = getSameRankGroups(cards)

    if (flush) results.Flush = flush
    if (straight) results.Straight = straight

    if (groups.length > 0) {
      const g0 = groups[0]!
      const g1 = groups[1]
      if (g0.length >= 5) {
        results["Five of a Kind"] = g0.slice(0, 5)
        results["Four of a Kind"] = g0.slice(0, 4)
        results["Three of a Kind"] = g0.slice(0, 3)
        results.Pair = g0.slice(0, 2)
      } else if (g0.length === 4) {
        results["Four of a Kind"] = g0
        results["Three of a Kind"] = g0.slice(0, 3)
        results.Pair = g0.slice(0, 2)
      } else if (g0.length === 3) {
        results["Three of a Kind"] = g0
        results.Pair = g0.slice(0, 2)
        if (g1 && g1.length >= 2) {
          results["Full House"] = g0.concat(g1.slice(0, 2))
          results["Two Pair"] = g0.slice(0, 2).concat(g1.slice(0, 2))
        }
      } else if (g0.length === 2) {
        results.Pair = g0
        if (g1 && g1.length >= 2) results["Two Pair"] = g0.concat(g1.slice(0, 2))
      }
      const sortedNonStone = cards.filter((c) => !isStone(c)).sort((a, b) => b.rankId - a.rankId)
      results["High Card"] = sortedNonStone.length > 0 ? [sortedNonStone[0]!] : []
    } else {
      results["High Card"] = []
    }

    if (results["Five of a Kind"] && results.Flush) {
      results["Flush Five"] = cards.filter(
        (c) => results["Five of a Kind"]!.includes(c) || results.Flush!.includes(c)
      )
    }
    if (results["Full House"] && results.Flush) results["Flush House"] = results["Full House"]
    if (results.Straight && results.Flush) {
      results["Straight Flush"] = cards.filter(
        (c) => results.Straight!.includes(c) || results.Flush!.includes(c)
      )
    }

    const handName = HAND_ORDER.find((h) => results[h] !== null) || "High Card"
    const baseSet = new Set(results[handName] || [])
    const scoringCards = cards.filter((c) => splash || baseSet.has(c) || isStone(c))

    let displayName: string = handName
    if (handName === "Straight Flush") {
      const minRank = Math.min(
        ...(results["Straight Flush"] || []).filter((c) => !isStone(c)).map((c) => c.rankId)
      )
      if (minRank >= 10) displayName = "Royal Flush"
    }

    return { handName, displayName, scoringCards, parts: results }
  }

  B.Poker = { isStone, isWild, cardHasSuit, isFaceCard, evaluatePokerHand }
}
