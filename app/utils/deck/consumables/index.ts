import type { DeckRunLike, DeckRuntime, PlayingCard } from "../types"
import { applySpectral, applyTarot } from "./effects"

export default function consumables(B: DeckRuntime): void {
  const L = B.text

  const getTargetRequirements = (item: DeckRunLike) => {
    const k = String(item.key)
    if (item.type === "Planet") return { min: 0, max: 0 }
    if (item.type === "Tarot") {
      if (k === "c_death") return { min: 2, max: 2 }
      const max = B.DATA.TAROTS[k]?.config?.max_highlighted
      return max ? { min: 1, max } : { min: 0, max: 0 }
    }
    if (item.type === "Spectral") {
      if (k === "c_aura") return { min: 1, max: 1 }
      const max = B.DATA.SPECTRALS[k]?.config?.max_highlighted
      return max ? { min: 1, max } : { min: 0, max: 0 }
    }
    return { min: 0, max: 0 }
  }

  const canUseConsumable = (
    item: DeckRunLike,
    game: DeckRunLike,
    selectedCards?: PlayingCard[]
  ) => {
    const sel = selectedCards || []
    const req = getTargetRequirements(item)
    if (req.max > 0) {
      if (game.hand.length === 0) return { ok: false, reason: L.emptyHand }
      if (sel.length < req.min || sel.length > req.max) {
        return {
          ok: false,
          reason:
            req.min === req.max
              ? `${L.exact}: ${req.min}`
              : `${L.from} ${req.min} ${L.to} ${req.max} ${L.cardCount}`
        }
      }
    }

    const k = String(item.key)
    if (k === "c_fool") {
      if (!game.lastTarotPlanet) return { ok: false, reason: L.unused }
      if (!game.canAddConsumable(!item.fromPack)) return { ok: false, reason: L.noCons }
    }
    if ((k === "c_high_priestess" || k === "c_emperor") && !game.canAddConsumable(!item.fromPack)) {
      return { ok: false, reason: L.noCons }
    }
    if (
      (k === "c_wheel_of_fortune" || k === "c_ectoplasm" || k === "c_hex") &&
      !game.jokers.some((j: { edition?: string | null }) => !j.edition)
    )
      return { ok: false, reason: L.noPlain }
    if (
      (k === "c_judgement" || k === "c_wraith" || k === "c_soul") &&
      game.jokers.length >= game.getJokerSlots()
    )
      return { ok: false, reason: L.noSlot }
    if (k === "c_ankh") {
      if (game.jokers.length === 0) return { ok: false, reason: L.noCopy }
      if (game.jokers.length === 1 && game.jokers.length >= game.getJokerSlots())
        return { ok: false, reason: L.copySlot }
    }
    if (
      ["c_familiar", "c_grim", "c_incantation", "c_sigil", "c_ouija", "c_immolate"].includes(k) &&
      game.hand.length === 0
    )
      return { ok: false, reason: L.needCards }

    return { ok: true }
  }

  const useConsumable = (item: DeckRunLike, game: DeckRunLike, selectedCards?: PlayingCard[]) => {
    const check = canUseConsumable(item, game, selectedCards)
    if (!check.ok) return { ok: false, reason: check.reason }
    const sel = selectedCards || []
    const k = String(item.key)

    if (item.type === "Planet") {
      const handType = B.DATA.PLANETS[k].config.hand_type
      game.levelUpHand(handType, 1)
      game.uniquePlanetsUsed[k] = true
      game.lastTarotPlanet = { type: "Planet", key: k }
      game.notifyJokers("planet_used", { key: k, handType })
      return { ok: true }
    }
    if (item.type === "Tarot") {
      applyTarot(B, item, game, sel)
      B.Blinds.updateCardDebuffs(game)
      return { ok: true }
    }
    if (item.type === "Spectral") {
      applySpectral(B, item, game, sel)
      B.Blinds.updateCardDebuffs(game)
      return { ok: true }
    }
    return { ok: false, reason: L.unknown }
  }

  const generatePackContents = (boosterKey: string, game: DeckRunLike) => {
    const def = B.DATA.BOOSTERS[boosterKey]
    const size = def.config.extra || 3
    const choose = def.config.choose || 1
    const kind = def.kind
    const items: DeckRunLike[] = []
    const seenKeys = new Set<string>()

    for (let i = 0; i < size; i++) {
      let item: DeckRunLike | null = null
      if (kind === "Arcana") {
        if (game.rng.next(`soul_arc${game.ante}`) > 0.997)
          item = game.createConsumable("Spectral", "c_soul")
        else if (game.usedVouchers.v_omen_globe && game.rng.next("omen_globe") > 0.8)
          item = game.createConsumable("Spectral", null, seenKeys)
        else item = game.createConsumable("Tarot", null, seenKeys)
      } else if (kind === "Celestial") {
        if (game.rng.next(`bh_cel${game.ante}`) > 0.997)
          item = game.createConsumable("Spectral", "c_black_hole")
        else if (game.usedVouchers.v_telescope && i === 0) {
          const most = game.mostPlayedHand()
          const pDef = (
            Object.values(B.DATA.PLANETS) as Array<{ key: string; config: { hand_type: string } }>
          ).find((p) => p.config.hand_type === most)
          item = game.createConsumable("Planet", pDef ? pDef.key : null, seenKeys)
        } else item = game.createConsumable("Planet", null, seenKeys)
      } else if (kind === "Spectral") {
        if (game.rng.next(`soul_spe${game.ante}`) > 0.997)
          item = game.createConsumable("Spectral", "c_soul")
        else if (game.rng.next(`bh_spe${game.ante}`) > 0.997)
          item = game.createConsumable("Spectral", "c_black_hole")
        else item = game.createConsumable("Spectral", null, seenKeys)
      } else if (kind === "Buffoon") {
        item = game.createJoker({ inShopOrPack: true, excludeKeys: seenKeys })
      } else if (kind === "Standard") {
        const suit = game.rng.pick(B.DATA.SUITS, `std_suit${game.ante}`)
        const rankObj = game.rng.pick(B.DATA.RANKS, `std_rank${game.ante}`)
        const card = game.createPlayingCard(suit, rankObj.id)
        if (game.rng.next(`std_enh${game.ante}`) > 0.6) {
          card.enhancement = game.rng.pick(Object.keys(B.DATA.ENHANCEMENTS), "std_enh_type")
        }
        card.edition = game.pollEdition(`std_ed${game.ante}`, 2, true, false)
        if (game.rng.next(`std_seal${game.ante}`) > 0.8) {
          const sp = game.rng.next(`std_seal_t${game.ante}`)
          card.seal = sp > 0.75 ? "Red" : sp > 0.5 ? "Blue" : sp > 0.25 ? "Gold" : "Purple"
        }
        item = { type: "PlayingCard", uid: card.uid, card }
      }

      if (item) {
        if (item.key) seenKeys.add(item.key)
        item.fromPack = true
        items.push(item)
      }
    }

    return { boosterKey, name: def.name, kind, choose, remaining: choose, items }
  }

  B.Consumables = { getTargetRequirements, canUseConsumable, useConsumable, generatePackContents }
}
