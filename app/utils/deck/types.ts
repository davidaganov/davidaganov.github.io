import type { DeckBonus } from "@app/composables/usePocket"

export type DeckLocale = "ru" | "en"

export type SuitName = "Spades" | "Hearts" | "Clubs" | "Diamonds"

export type DeckRunStateName =
  "START" | "BLIND_SELECT" | "PLAYING" | "CASH_OUT" | "SHOP" | "PACK" | "VICTORY" | "GAME_OVER"

export type BlindType = "Small" | "Big" | "Boss"

export type EditionKey = "foil" | "holo" | "polychrome" | "negative"

export type SealKey = "Gold" | "Red" | "Blue" | "Purple"

export interface PlayingCard {
  uid: number
  suit: SuitName
  rank: string
  rankId: number
  baseChips: number
  enhancement: string | null
  edition: EditionKey | null
  seal: SealKey | null
  permaBonus: number
  debuffed: boolean
  faceDown: boolean
  playedThisAnte?: boolean
}

export interface JokerItem {
  uid: number
  key: string
  type: "Joker"
  edition: EditionKey | null
  eternal: boolean
  perishable: boolean
  perishTally: number
  rental: boolean
  debuffed: boolean
  cost: number
  sellCost: number
  state: Record<string, unknown>
}

export interface ConsumableItem {
  uid: number
  key: string
  type: "Tarot" | "Planet" | "Spectral"
  edition: EditionKey | null
  cost: number
  sellCost: number
}

export interface ShopItem {
  uid: number
  type: "Joker" | "Tarot" | "Planet" | "Spectral" | "Voucher" | "Booster" | "PlayingCard"
  key?: string
  card?: PlayingCard
  edition?: EditionKey | null
  eternal?: boolean
  perishable?: boolean
  rental?: boolean
  cost: number
  sellCost?: number
  bought?: boolean
}

export interface ActivePack {
  boosterKey: string
  kind: string
  remaining: number
  items: ShopItem[]
}

export interface ScoreStep {
  uid?: number | null
  label: string
  chips: number
  mult: number
  factor?: number
  dollars?: number
}

export interface HandEvalResult {
  name: string
  displayName: string
  scoringCards: PlayingCard[]
  allCards: PlayingCard[]
  level: number
  chips: number
  mult: number
}

export interface LeaderboardRow {
  initials: string
  best_hand: number
  ante: number
  round: number
  won: boolean
  seed: string
  created_at?: string
}

export interface LeaderboardPayload {
  initials: string
  bestHand: number
  ante: number
  round: number
  won: boolean
  seed: string
}

export interface LeaderboardClient {
  fetchTop: () => Promise<LeaderboardRow[]>
  submit: (payload: LeaderboardPayload) => Promise<{ ok: boolean; error?: string }>
}

export interface DeckStage3d {
  mountBox: (container: HTMLElement) => void
  unmountBox: () => void
  playBurn: (host: ShadowRoot | HTMLElement, cardSpriteUrl?: string, lightColor?: number) => void
  dispose: () => void
}

export interface DeckMountEvents {
  status: (data: { active: boolean; hide: boolean }) => void
  close: () => void
  locale: string
  getBonuses: () => DeckBonus[]
  leaderboard: LeaderboardClient | null
  stage3d: DeckStage3d | null
}

export interface DeckTextCatalog {
  [key: string]: unknown
  title: string
  first: string
  intro: string
  start: string
  bonuses: string
  disabled: string
  goal: string
  reward: string
  score: string
  choose: string
  deck: string
  hands: string
  discards: string
  money: string
  ante: string
  round: string
  tags: string
  newRun: string
  jokers: string
  emptyJokers: string
  cons: string
  emptyCons: string
  selectBlind: string
  rerollBoss: string
  minimum: string
  select: string
  skip: string
  selected: string
  rank: string
  suit: string
  play: string
  discard: string
  cleared: string
  total: string
  collect: string
  results: string
  shop: string
  eternal: string
  rental: string
  perishable: string
  bossDisabled: string
  apply: string
  sell: string
  take: string
  add: string
  use: string
  open: string
  buy: string
  buyUse: string
  flipped: string
  sold: string
  next: string
  reroll: string
  discount: string
  cards: string
  voucher: string
  boosters: string
  remaining: string
  of: string
  targets: string
  win: string
  winSub: string
  loss: string
  lossSub: string
  best: string
  frequent: string
  endless: string
  again: string
  search: string
  full: string
  remainingTab: string
  ranks: string
  left: string
  legend: string
  close: string
  volume: string
  mute: string
  unmute: string
  music: string
  handsInfo: string
  played: string
  speed: string
  perLevel: string
  seed: string
  seedPlaceholder: string
  share: string
  copied: string
  records: string
  leaderboard: string
  yourBest: string
  winsRuns: string
  discoveredJokers: string
  submitScore: string
  submitted: string
  initialsHint: string
  initialsInvalid: string
  initialsBlocked: string
  boardLoading: string
  boardEmpty: string
  boardHint: string
  boardError: string
  reviveCta: string
  reviveDesc: string
  reviveOpen: string
  reviveCheck: string
  reviveChecking: string
  reviveNotFound: string
  reviveRestarred: string
  reviveOther: string
  reviveError: string
  reviveSuccess: string
  back: string
  confirm: string
  blindWon: string
  base: string
  mult: string
  chips: string
  level: string
  slot: string
  debuff: string
  lock: string
  victory: string
  unusedHands: string
  unusedDiscards: string
  interest: string
  perFive: string
  royal: string
  rankShort: Record<string, string>
  ranksLong: Record<string, string>
  suits: Record<string, string>
  rarity: Record<number, string>
  states: Record<string, string>
}

export interface DeckRecordData {
  bestHand: number
  wins: number
  runs: number
  seenJokers: string[]
  lastInitials: string
}

export interface DeckRecordsApi {
  get: () => DeckRecordData
  syncFromGame: (game: DeckRunLike, finished?: boolean) => void
  setLastInitials: (initials: string) => void
  formatShare: (game: DeckRunLike) => string
  sanitizeSeed: (raw: unknown) => string
  sanitizeInitials: (raw: unknown) => string
  isBlockedInitials: (tag: string) => boolean
  hasLeaderboard: () => boolean
  fetchTop: () => Promise<LeaderboardRow[]>
  submit: (payload: LeaderboardPayload) => Promise<{ ok: boolean; error?: string }>
}

export interface DeckSoundApi {
  play: (cue: string, opts?: { rate?: number }) => void
  startBgm: () => void
  stopBgm: () => void
  unlock: () => void
}

export interface DeckSpeedApi {
  get: () => number
  cycle: () => number
}

// Engine runtime objects use dynamic catalog records; typed via Record<string, any> avoided by unknown/specific shapes.

export type DeckCatalogRecord = Record<string, any>

export type DeckRunLike = Record<string, any>

export interface DeckRuntime {
  locale: DeckLocale
  text: DeckTextCatalog
  cards: Record<string, { name: string; desc?: string }>
  DATA: DeckCatalogRecord
  handName: (key: string) => string
  rankName: (key: string) => string
  planetDescription: (key: string, game: DeckRunLike) => string | null

  SeededRNG: any

  Poker: any

  Blinds: any

  Jokers: any

  Consumables: any

  Meta: any

  GameEngine: any

  PocketRun: any
  game: DeckRunLike
  cardSprite: (card: Partial<PlayingCard>) => string
  portrait: (n?: number) => string
  shopArt: (kind: string, key?: string) => string
  shopSpriteUrl: (kind: string, key?: string) => string
  sound?: DeckSoundApi
  records?: DeckRecordsApi
  speed?: DeckSpeedApi
  positions: () => Map<string, DOMRect>
  settle: (before: Map<string, DOMRect>) => void
  discard: (done: () => void) => void
  reorder: (isJoker: boolean, uid: number, target: number) => void
  animateScore: (steps: ScoreStep[], total: number, done: () => void) => void
}
