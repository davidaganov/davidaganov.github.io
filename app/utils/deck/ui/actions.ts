import type { DeckBonus } from "@app/composables/usePocket"
import type { DeckRunLike, DeckRuntime, DeckStage3d } from "../types"
import { playConsumableRitual, playVoucherRitual } from "./ritual"
import { transitionScreen } from "./transitions"

export interface UiActionContext {
  B: DeckRuntime
  surface: ShadowRoot
  game: DeckRunLike
  stage3d: DeckStage3d | null
  readBonuses: () => DeckBonus[]
  pop: {
    dismissRail: () => void
    shakeScreen: (power?: number) => void
    showToast: (msg: string) => void
  }
  getPendingSeed: () => string
  setPendingSeed: (val: string) => void
  setOpenModal: (val: string | null) => void
  setDeckTab: (val: string) => void
  getSubmitting: () => boolean
  setSubmitting: (val: boolean) => void
  setSubmittedRunSeed: (val: string | null) => void
  render: () => void
  renderModalsOnly: () => void
  syncCardSelection: () => void
  closeModalAnimated: () => void
  loadLeaderboard: () => Promise<void>
  startStarRevive: (excludeCurrent?: boolean) => void
  markReviveOpened: () => void
  verifyStarRevive: () => void
}

export const handleUiAction = (ctx: UiActionContext, el: HTMLElement): void => {
  const { B, surface, game, stage3d, pop } = ctx
  const L = B.text
  const act = el.dataset.act
  const uid = el.dataset.uid ? Number(el.dataset.uid) : null
  const oldCards = B.positions()
  const prevState = game.state
  const focusKey = el.tagName === "DIV" && el.dataset.uid
  let res: { ok?: boolean; reason?: string; handScore?: number } | null = null
  let cue: string | null = null
  let ritualItem: DeckRunLike | null = null
  let ritualVoucherKey: string | null = null
  const affectedIds = (game.selectedIds as number[]).slice()

  switch (act) {
    case "replay":
      game.bonuses = ctx.readBonuses()
      ctx.setSubmittedRunSeed(null)
      game.replay()
      cue = "shuffle"
      break
    case "start-run":
      ctx.setSubmittedRunSeed(null)
      game.begin("b_red", 1, ctx.getPendingSeed() || undefined, ctx.readBonuses())
      ctx.setPendingSeed("")
      B.records?.syncFromGame(game)
      cue = "shuffle"
      break
    case "copy-seed": {
      const seed = String(game.rng?.seedStr || "")
      if (seed && navigator.clipboard) {
        void navigator.clipboard.writeText(seed).catch(() => {})
        pop.showToast(`${L.copied} ${seed}`)
      }
      B.sound?.play("uiClick")
      return
    }
    case "share-run": {
      const text = B.records?.formatShare(game) || ""
      if (text && navigator.clipboard) {
        void navigator.clipboard.writeText(text).catch(() => {})
        pop.showToast(L.copied)
      }
      B.sound?.play("uiClick")
      return
    }
    case "submit-score": {
      if (!B.records?.hasLeaderboard() || ctx.getSubmitting()) return
      const input = surface.querySelector<HTMLInputElement>("[data-initials-input]")
      const tag = B.records.sanitizeInitials(input?.value || "")
      if (tag.length < 1 || tag.length > 3) {
        pop.showToast(L.initialsInvalid)
        input?.focus()
        return
      }
      if (B.records.isBlockedInitials(tag)) {
        pop.showToast(L.initialsBlocked)
        input?.focus()
        return
      }
      ctx.setSubmitting(true)
      B.records.setLastInitials(tag)
      ctx.render()
      const seed = String(game.rng?.seedStr || "")
      void B.records
        .submit({
          initials: tag,
          bestHand: game.bestHandScore,
          ante: game.state === "VICTORY" ? game.winAnte : game.ante,
          round: game.round,
          won: game.state === "VICTORY",
          seed
        })
        .then((out) => {
          ctx.setSubmitting(false)
          if (out?.ok) {
            ctx.setSubmittedRunSeed(seed)
            B.sound?.play("win")
            pop.showToast(L.submitted)
            void ctx.loadLeaderboard()
          } else {
            pop.showToast(out?.error === "blocked_initials" ? L.initialsBlocked : L.boardError)
          }
          ctx.render()
        })
      return
    }
    case "to-start":
      if (!["VICTORY", "GAME_OVER"].includes(game.state) && !confirm(L.confirm)) return
      ctx.setOpenModal(null)
      game.state = "START"
      cue = "uiClick"
      break
    case "select-blind":
      game.selectBlind(el.dataset.type)
      cue = "shuffle"
      break
    case "skip-blind":
      game.skipBlind(el.dataset.type)
      cue = "uiClick"
      break
    case "reroll-boss":
      res = game.rerollBossBlind()
      cue = "coin"
      break
    case "toggle-card":
      game.toggleSelectCard(uid)
      B.sound?.play("cardSelect")
      if (game.state === "PLAYING") ctx.syncCardSelection()
      else ctx.renderModalsOnly()
      return
    case "sort-hand":
      game.sortHand(el.dataset.mode)
      cue = "cardSlide"
      break
    case "play-hand":
      res = game.playSelectedHand()
      break
    case "discard-hand":
      res = game.discardSelected()
      break
    case "cash-out":
      game.collectCashOut()
      cue = "cashout"
      break
    case "continue-endless":
      game.continueEndless()
      cue = "uiClick"
      break
    case "exit-shop":
      game.exitShop()
      cue = "uiClick"
      break
    case "reroll-shop":
      res = game.rerollShop()
      cue = "coin"
      break
    case "buy-shop":
      res = game.buyShopCard(uid, false)
      cue = "coin"
      break
    case "buy-use-shop":
      ritualItem = (game.shop.cards as DeckRunLike[]).find((c) => c.uid === uid) || null
      res = game.buyShopCard(uid, true)
      cue = "mult"
      break
    case "redeem-voucher":
      ritualVoucherKey =
        ((game.shop.vouchers as DeckRunLike[]).find((v) => v.uid === uid)?.key as string) || null
      res = game.redeemVoucher(uid)
      cue = "coin"
      break
    case "open-booster":
      res = game.openShopBooster(uid)
      cue = "packOpen"
      break
    case "pick-pack": {
      const candidate =
        (game.activePack?.items as DeckRunLike[] | undefined)?.find((it) => it.uid === uid) || null
      if (candidate && ["Planet", "Tarot", "Spectral"].includes(candidate.type)) {
        ritualItem = candidate
      }
      res = game.pickFromPack(uid)
      cue = ritualItem ? "mult" : "cardSelect"
      break
    }
    case "skip-pack":
      game.skipActivePack()
      cue = "uiClick"
      break
    case "sell-joker":
      res = game.sellJoker(uid)
      if (res?.ok !== false) stage3d?.playBurn(surface, "/pocket/cards/joker-rose.png?v=2")
      cue = "coin"
      break
    case "sell-cons":
      res = game.sellConsumable(uid)
      if (res?.ok !== false) stage3d?.playBurn(surface, "/pocket/cards/back.png?v=2")
      cue = "coin"
      break
    case "use-cons":
      ritualItem = (game.consumables as DeckRunLike[]).find((c) => c.uid === uid) || null
      res = game.useOwnedConsumable(uid)
      cue = "mult"
      break
    case "open-modal":
      ctx.setOpenModal(el.dataset.modal || null)
      if (el.dataset.modal === "deck")
        ctx.setDeckTab(game.state === "PLAYING" ? "remaining" : "full")
      B.sound?.play("uiClick")
      ctx.renderModalsOnly()
      if (el.dataset.modal === "records") void ctx.loadLeaderboard()
      return
    case "deck-tab":
      ctx.setDeckTab(el.dataset.tab || "full")
      B.sound?.play("uiClick")
      ctx.renderModalsOnly()
      return
    case "cycle-speed":
      B.speed?.cycle()
      cue = "uiClick"
      break
    case "close-modal":
      B.sound?.play("uiClick")
      ctx.closeModalAnimated()
      return
    case "revive-start":
      B.sound?.play("uiClick")
      ctx.startStarRevive(false)
      return
    case "revive-other":
      B.sound?.play("uiClick")
      ctx.startStarRevive(true)
      return
    case "revive-open":
      B.sound?.play("uiClick")
      ctx.markReviveOpened()
      return
    case "revive-check":
      B.sound?.play("uiClick")
      ctx.verifyStarRevive()
      return
  }

  if (res?.ok !== false && cue) B.sound?.play(cue)

  if ((act === "play-hand" || act === "discard-hand") && res?.ok) {
    game.save()
    const finish = () => {
      const ended = prevState !== game.state && ["VICTORY", "GAME_OVER"].includes(game.state)
      B.records?.syncFromGame(game, ended)
      transitionScreen(surface, prevState, game.state, () => {
        ctx.render()
        B.settle(oldCards)
        if (prevState !== game.state) {
          ;(surface.host as HTMLElement).scrollTo(0, 0)
          if (game.state === "GAME_OVER") {
            B.sound?.play("error")
            pop.shakeScreen(8)
          } else if (game.state === "VICTORY") {
            B.sound?.play("win")
            pop.shakeScreen(5)
          } else if (game.state === "CASH_OUT") {
            B.sound?.play("coin")
            pop.shakeScreen(3.5)
          }
        }
      })
    }
    if (act === "discard-hand") B.discard(finish)
    else B.animateScore(game.steps, res.handScore || 0, finish)
    return
  }

  transitionScreen(surface, prevState, game.state, () => {
    ctx.render()
    B.settle(oldCards)
    if (ritualItem && res?.ok !== false) {
      playConsumableRitual(B, surface, ritualItem, game, affectedIds, stage3d)
      pop.shakeScreen(3)
    } else if (ritualVoucherKey && res?.ok !== false) {
      playVoucherRitual(B, surface, ritualVoucherKey, stage3d)
      pop.shakeScreen(3)
    }
    if (
      [
        "buy-shop",
        "buy-use-shop",
        "redeem-voucher",
        "sell-joker",
        "sell-cons",
        "cash-out"
      ].includes(act || "") &&
      res?.ok !== false
    ) {
      pop.shakeScreen(2.5)
    }
    if (prevState !== game.state) (surface.host as HTMLElement).scrollTo(0, 0)
    if (focusKey) {
      surface.querySelector<HTMLElement>(`[data-act="${act}"][data-uid="${uid}"]`)?.focus({
        preventScroll: true
      })
    }
  })
}
