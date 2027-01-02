import { escHtml } from "../helpers"
import { lucideIcon } from "../icons"
import type { DeckRunLike, DeckRuntime, PlayingCard } from "../types"

const ITEM_TABLE: Record<string, string> = {
  Joker: "JOKERS",
  Planet: "PLANETS",
  Tarot: "TAROTS",
  Spectral: "SPECTRALS",
  Voucher: "VOUCHERS",
  Booster: "BOOSTERS"
}

export const formatItemDesc = (B: DeckRuntime, game: DeckRunLike, item: DeckRunLike): string => {
  const L = B.text
  if (item.type === "Joker") return B.DATA.JOKERS[item.key]?.desc || ""
  if (item.type === "Tarot") return B.DATA.TAROTS[item.key]?.desc || ""
  if (item.type === "Planet") {
    const p = B.DATA.PLANETS[item.key]
    const translated = B.planetDescription(item.key, game)
    if (translated) return translated
    const h = (B.DATA.POKER_HANDS as DeckRunLike[]).find((x) => x.key === p.config.hand_type)
    return h ? `${h.name} · +1 ${L.level} (+${h.lChips} ${L.chips}, +${h.lMult} ${L.mult})` : p.desc
  }
  if (item.type === "Spectral") return B.DATA.SPECTRALS[item.key]?.desc || ""
  if (item.type === "Voucher") return B.DATA.VOUCHERS[item.key]?.desc || ""
  if (item.type === "Booster") {
    const b = B.DATA.BOOSTERS[item.key]
    return `${L.select} ${b.config.choose} ${L.of} ${b.config.extra}`
  }
  if (item.type === "PlayingCard") {
    const c = item.card as PlayingCard
    const parts = [game.formatCardShort(c)]
    if (c.enhancement) parts.push(B.DATA.ENHANCEMENTS[c.enhancement].name)
    if (c.edition) parts.push(B.DATA.EDITIONS[c.edition].name)
    if (c.seal) parts.push(B.DATA.SEALS[c.seal].name)
    return parts.join(" • ")
  }
  return ""
}

export const highlightDesc = (raw: string): string =>
  escHtml(raw)
    .replace(
      /([+−-]\d+(?:[.,]\d+)?(?:\s*(?:множ\.|Mult))|×\d+(?:[.,]\d+)?|X\d+(?:[.,]\d+)?)/gi,
      '<span class="hl-mult">$1</span>'
    )
    .replace(/(\+\d+(?:\s*(?:фиш\.|Chips)))/gi, '<span class="hl-chips">$1</span>')
    .replace(/(\$\d+|\d+\$)/g, '<span class="hl-money">$1</span>')

export const renderEditionBadge = (B: DeckRuntime, ed?: string | null): string => {
  if (!ed) return ""
  const L = B.text
  const map: Record<string, string> = {
    foil: `<span class="badge b-foil">${B.cards.foil?.name} +50 ${L.chips}</span>`,
    holo: `<span class="badge b-holo">${B.cards.holo?.name} +10 ${L.mult}</span>`,
    polychrome: `<span class="badge b-poly">${B.cards.polychrome?.name} ×1.5</span>`,
    negative: `<span class="badge b-neg">${B.cards.negative?.name} +1 ${L.slot}</span>`
  }
  return map[ed] || ""
}

export const renderPlayingCard = (
  B: DeckRuntime,
  game: DeckRunLike,
  c: PlayingCard,
  interactive: boolean
): string => {
  const L = B.text
  const selected = interactive && (game.selectedIds as number[]).includes(c.uid)
  const forced = game.blindState?.forcedCardId === c.uid
  const isStone = c.enhancement === "m_stone"
  const sprite = B.cardSprite(c)
  const sealBadge =
    !c.faceDown && c.seal ? `<span class="card-seal seal-${c.seal}" aria-hidden="true"></span>` : ""

  const tipLines: string[] = []
  if (interactive && !c.faceDown) {
    if (c.enhancement)
      tipLines.push(
        B.DATA.ENHANCEMENTS[c.enhancement].desc || B.DATA.ENHANCEMENTS[c.enhancement].name
      )
    if (c.edition) tipLines.push(B.DATA.EDITIONS[c.edition].desc || B.DATA.EDITIONS[c.edition].name)
    if (c.seal) tipLines.push(B.DATA.SEALS[c.seal].desc || B.DATA.SEALS[c.seal].name)
    if (c.permaBonus) tipLines.push(`+${c.permaBonus} ${L.chips}`)
    if (c.debuffed) tipLines.push(L.debuff)
    if (forced) tipLines.push(L.lock)
  }

  const hasTip = tipLines.length > 0
  const cardTip = hasTip
    ? `<div class="tip" popover="manual" role="tooltip"><strong class="tip-title">${escHtml(game.formatCardShort(c))}</strong><div class="tip-box">${tipLines.map((l) => `<div>${highlightDesc(l)}</div>`).join("")}</div></div>`
    : ""

  return `
    <div data-edition="${c.faceDown ? "" : c.edition || ""}" data-enh="${c.faceDown ? "" : c.enhancement || ""}" data-seal="${c.faceDown ? "" : c.seal || ""}" ${hasTip ? 'data-has-tip="true"' : ""} class="p-card sprite-card ${selected ? "selected" : ""} ${c.debuffed ? "debuffed" : ""} ${c.faceDown ? "facedown" : ""} ${forced ? "forced" : ""}" style="--i:${c.uid % 8}"
         ${interactive ? `role="button" tabindex="0" aria-pressed="${selected}" aria-label="${c.faceDown ? "?" : escHtml(game.formatCardShort(c))}" data-act="toggle-card" data-uid="${c.uid}"` : ""}>
      <img class="card-sprite${isStone && !c.faceDown ? " stone-sprite" : ""}" src="${sprite}" alt="" draggable="false">
      ${sealBadge}
    </div>${cardTip}
  `
}

export const renderProduct = (
  B: DeckRuntime,
  game: DeckRunLike,
  item: DeckRunLike,
  index: number,
  mode: "shop" | "owned" | "pack" = "shop"
): string => {
  const L = B.text
  const { type, key, uid, cost } = item
  const def = ITEM_TABLE[type] ? B.DATA[ITEM_TABLE[type]!]?.[key] : undefined
  const label = def?.name || game.formatCardShort(item.card)
  const kind = def?.kind || type
  const action =
    type === "Voucher" ? "redeem-voucher" : type === "Booster" ? "open-booster" : "buy-shop"
  const canQuickUse =
    ["Planet", "Tarot", "Spectral"].includes(type) &&
    B.Consumables.getTargetRequirements(item).max === 0

  const flags = [
    item.eternal && L.eternal,
    item.rental && `${L.rental} -$3`,
    item.perishable && `${L.perishable} (${item.perishableLeft})`,
    item.bossDisabled && L.bossDisabled
  ].filter(Boolean) as string[]

  const owned = mode === "owned"
  const joker = type === "Joker"
  const hidden = owned && joker && Boolean(game.blindState?.flippedJokers)
  const stat = owned && joker && !hidden ? B.Jokers.getJokerDisplayStats(item, game) : ""

  const btn = (act: string, text: string, cls = "", disabled = false) =>
    `<button class="rail-btn ${cls}" data-act="${act}" data-uid="${uid}" ${disabled ? "disabled" : ""}>${text}</button>`

  const isCons = ["Planet", "Tarot", "Spectral"].includes(type)
  const canAfford = Number(game.dollars) - Number(cost || 0) >= game.getBankruptLimit()
  const hasJokerRoom =
    game.jokers.length < game.getJokerSlots() + (item.edition === "negative" ? 1 : 0)
  const canUseNow =
    isCons && Boolean(B.Consumables.canUseConsumable(item, game, game.getSelectedCards()).ok)
  const canQuickUseNow = canQuickUse && Boolean(B.Consumables.canUseConsumable(item, game, []).ok)
  const buyDisabled = !canAfford || (joker && !hasJokerRoom) || (isCons && !game.canAddConsumable())
  const packPickDisabled = (joker && !hasJokerRoom) || (isCons && !canUseNow)

  const actions = owned
    ? (joker ? "" : btn("use-cons", L.apply, "btn-green", !canUseNow)) +
      btn(
        joker ? "sell-joker" : "sell-cons",
        `${L.sell} $${item.sellCost}`,
        "btn-danger",
        item.eternal
      )
    : mode === "pack"
      ? btn(
          "pick-pack",
          joker ? L.take : item.card ? L.add : L.use,
          "btn-primary",
          packPickDisabled
        )
      : btn(action, type === "Booster" ? L.open : L.buy, "btn-buy", buyDisabled) +
        (canQuickUse
          ? btn("buy-use-shop", L.buyUse, "btn-green", !canAfford || !canQuickUseNow)
          : "")

  const title = hidden ? L.flipped : escHtml(label)
  const rarityPill =
    !hidden && def?.rarity
      ? `<span class="rarity-pill r-${def.rarity}">${escHtml(L.rarity[def.rarity])}</span>`
      : !hidden && type !== "PlayingCard"
        ? `<span class="rarity-pill t-${type}">${escHtml(String(L[type === "Voucher" ? "voucher" : type === "Booster" ? "boosters" : "cons"] || type))}</span>`
        : ""
  const tip = hidden
    ? ""
    : `<div class="tip-box">${highlightDesc(formatItemDesc(B, game, item))}${stat ? `<div class="tip-stat">${escHtml(stat)}</div>` : ""}</div>
       <div class="tip-foot">${rarityPill}${renderEditionBadge(B, item.edition)}${flags.map((f) => `<span class="badge">${escHtml(f)}</span>`).join("")}</div>`

  const stickers =
    !hidden && joker
      ? [
          item.eternal
            ? `<span class="j-sticker s-eternal" aria-hidden="true">${lucideIcon("infinity", 11)}</span>`
            : "",
          item.perishable
            ? `<span class="j-sticker s-perish" aria-hidden="true">${item.perishableLeft}</span>`
            : "",
          item.rental ? `<span class="j-sticker s-rental" aria-hidden="true">$</span>` : ""
        ].join("")
      : ""

  return `<article class="product ${type} ${mode} ${def?.rarity ? `rarity-${def.rarity}` : ""} ${owned && joker && B.Jokers.isDisabled(item) ? "inactive" : ""}" data-uid="${uid}" data-edition="${hidden ? "" : item.edition || ""}" ${owned && joker ? `data-joker="${uid}" data-owned="true"` : ""} style="--i:${index}">
    <div class="cover" tabindex="0" role="button" aria-label="${title}" aria-describedby="tip-${uid}">
      ${mode === "shop" ? `<span class="price">$${cost}</span>` : ""}
      ${stickers ? `<div class="j-stickers">${stickers}</div>` : ""}
      ${hidden ? `<img class="card-sprite" src="/pocket/cards/back.png?v=2" alt="" draggable="false">` : item.card ? renderPlayingCard(B, game, item.card, false) : B.shopArt(kind, key || String(uid))}
    </div>
    <div class="tip" popover="manual" id="tip-${uid}" role="tooltip"><strong class="tip-title">${title}</strong>${tip}</div>
    <div class="action-rail" popover="manual" id="act-${uid}">${actions}</div>
  </article>`
}
