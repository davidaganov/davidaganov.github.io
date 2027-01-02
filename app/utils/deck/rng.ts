import type { DeckRuntime } from "./types"

const hashString = (str: string): number => {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619) >>> 0
  }
  return h >>> 0
}

export class SeededRNG {
  seedStr: string
  baseHash: number
  streams: Record<string, number>

  constructor(seedStr?: string) {
    this.seedStr = seedStr || SeededRNG.randomSeed()
    this.baseHash = hashString(this.seedStr)
    this.streams = {}
  }

  static randomSeed(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    let out = ""
    for (let i = 0; i < 8; i++) {
      out += chars[Math.floor(Math.random() * chars.length)]
    }
    return out
  }

  next(key?: string): number {
    const k = String(key || "default")
    if (this.streams[k] === undefined) {
      this.streams[k] = (this.baseHash ^ hashString(k)) >>> 0
    }
    let t = (this.streams[k] += 0x6d2b79f5) >>> 0
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  int(min: number, max: number, key?: string): number {
    return min + Math.floor(this.next(key) * (max - min + 1))
  }

  pick<T>(arr: readonly T[] | null | undefined, key?: string): T | null {
    if (!arr || arr.length === 0) return null
    return arr[Math.floor(this.next(key) * arr.length)] ?? null
  }

  shuffle<T>(arr: readonly T[], key?: string): T[] {
    const copy = arr.slice()
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(this.next(key) * (i + 1))
      const tmp = copy[i]!
      copy[i] = copy[j]!
      copy[j] = tmp
    }
    return copy
  }
}

export default function rng(B: DeckRuntime): void {
  B.SeededRNG = SeededRNG
}
