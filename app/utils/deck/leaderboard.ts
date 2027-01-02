import type { SupabaseClient } from "@supabase/supabase-js"
import type { LeaderboardClient, LeaderboardPayload, LeaderboardRow } from "./types"

export const createLeaderboardClient = (
  supabase: SupabaseClient | undefined
): LeaderboardClient | null => {
  if (!supabase) return null

  return {
    async fetchTop(): Promise<LeaderboardRow[]> {
      const { data, error } = await supabase.rpc("get_deck_leaderboard", { p_limit: 15 })
      if (error) throw error
      return (data ?? []) as LeaderboardRow[]
    },
    async submit(payload: LeaderboardPayload): Promise<{ ok: boolean; error?: string }> {
      const { data, error } = await supabase.rpc("submit_deck_score", {
        p_initials: payload.initials,
        p_best_hand: payload.bestHand,
        p_ante: payload.ante,
        p_round: payload.round,
        p_won: payload.won,
        p_seed: payload.seed
      })
      if (error) return { ok: false, error: error.message }
      return (data ?? { ok: false, error: "unknown" }) as { ok: boolean; error?: string }
    }
  }
}
