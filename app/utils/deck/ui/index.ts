import { isReducedMotion } from "../helpers"
import { markRepoClaimed, requestStarChallenge, verifyStarChallenge } from "../starRevive"
import type { DeckMountEvents, DeckRunLike, DeckRuntime } from "../types"
import { handleUiAction } from "./actions"
import { type BoardState, renderBoardMarkup, renderModal } from "./modals"
import { createUiPopovers } from "./popovers"
import { syncPlayingStageInPlace, syncTopBarInPlace } from "./reconcile"
import {
  renderPackOverlay,
  renderSidebar,
  renderStage,
  renderStartScreen,
  renderTopBar,
  type ReviveState
} from "./screens"
import { transitionScreen } from "./transitions"

export default function ui(
  B: DeckRuntime,
  surface: ShadowRoot,
  {
    status,
    close,
    getBonuses,
    stage3d
  }: Pick<DeckMountEvents, "status" | "close" | "getBonuses" | "stage3d">,
  signal?: AbortSignal
): (initialSeed?: string) => void {
  const L = B.text
  const game: DeckRunLike = B.PocketRun.restore()
  B.game = game
  const readBonuses = () => (typeof getBonuses === "function" ? getBonuses() : [])
  const pop = createUiPopovers(B, surface)

  let openModal: string | null = null
  let modalClosing = false
  let deckTab = "remaining"
  let pendingSeed = ""
  let submittedRunSeed: string | null = null
  let submittingScore = false
  let boardState: BoardState = { loading: false, error: false, rows: null }
  let reviveState: ReviveState = { status: "idle", challenge: null, openedLink: false }

  const resetRevive = () => {
    reviveState = { status: "idle", challenge: null, openedLink: false }
  }

  const notify = (hide = false) => status({ active: game.state !== "START", hide })

  const screenState = () => ({
    pendingSeed,
    submittedRunSeed,
    submittingScore,
    hasStage3d: Boolean(stage3d),
    bonuses: readBonuses(),
    revive: reviveState
  })

  const renderModalsOnly = () => {
    const modalRoot = surface.getElementById("modal-root")
    if (modalRoot) {
      modalRoot.innerHTML =
        (game.state === "PACK" ? renderPackOverlay(B, game) : "") +
        renderModal(B, game, openModal, deckTab, boardState)
    }
  }

  const render = () => {
    if (game.state !== "GAME_OVER" && reviveState.status !== "idle") resetRevive()
    game.save()
    notify()
    ;(surface.host as HTMLElement).dataset.state = game.state
    const app = surface.getElementById("app")
    if (!app) return

    if (game.state === "START") {
      app.innerHTML = renderStartScreen(B, screenState())
      const boxStage = surface.querySelector?.<HTMLElement>("[data-box-stage]")
      if (boxStage) stage3d?.mountBox(boxStage)
    } else {
      stage3d?.unmountBox()
      const existingLayout =
        typeof app.querySelector === "function" ? app.querySelector(".run-layout") : null
      if (existingLayout) {
        const sidebarEl = existingLayout.querySelector(".sidebar")
        if (sidebarEl) sidebarEl.outerHTML = renderSidebar(B, game)
        const topBarEl = existingLayout.querySelector(".top-bar")
        if (topBarEl) syncTopBarInPlace(B, game, topBarEl)
        const stageEl = existingLayout.querySelector(".stage")
        if (stageEl) {
          if (game.state !== "PLAYING" || !syncPlayingStageInPlace(B, game, stageEl)) {
            stageEl.innerHTML = renderStage(B, game, screenState())
          }
        }
      } else {
        app.innerHTML = `
          <div class="run-layout">
            ${renderSidebar(B, game)}
            <main class="main-area">
              ${renderTopBar(B, game)}
              <section class="stage">${renderStage(B, game, screenState())}</section>
            </main>
          </div>
        `
      }
    }
    renderModalsOnly()
  }

  const syncCardSelection = () => {
    const selCount = game.selectedIds.length
    const selectedCards = game.getSelectedCards()

    if (game.state === "PACK") {
      const modalRoot = surface.getElementById("modal-root")
      if (!modalRoot || typeof modalRoot.querySelectorAll !== "function") {
        renderModalsOnly()
        return
      }
      for (const card of modalRoot.querySelectorAll<HTMLElement>(
        '.pack-hand .p-card[data-act="toggle-card"]'
      )) {
        const sel = (game.selectedIds as number[]).includes(Number(card.dataset.uid))
        card.classList.toggle("selected", sel)
        card.setAttribute("aria-pressed", String(sel))
      }
      const packLabel = modalRoot.querySelector(".pack-hand .score-label")
      if (packLabel) packLabel.textContent = `${L.targets} (${L.selected}: ${selCount})`
      const items = (game.activePack?.items as DeckRunLike[] | undefined) || []
      for (const btn of modalRoot.querySelectorAll<HTMLButtonElement>('[data-act="pick-pack"]')) {
        const item = items.find((it) => it.uid === Number(btn.dataset.uid))
        if (!item) continue
        const isCons = ["Planet", "Tarot", "Spectral"].includes(item.type)
        const hasJokerRoom =
          game.jokers.length < game.getJokerSlots() + (item.edition === "negative" ? 1 : 0)
        btn.disabled =
          (item.type === "Joker" && !hasJokerRoom) ||
          (isCons && !B.Consumables.canUseConsumable(item, game, selectedCards).ok)
      }
      game.save()
      return
    }

    const app = surface.getElementById("app")
    if (!app) return
    for (const card of app.querySelectorAll<HTMLElement>(
      '.hand-cards .p-card[data-act="toggle-card"]'
    )) {
      const sel = (game.selectedIds as number[]).includes(Number(card.dataset.uid))
      card.classList.toggle("selected", sel)
      card.setAttribute("aria-pressed", String(sel))
    }
    const selLabel = app.querySelector(".hand-toolbar .score-label")
    if (selLabel) selLabel.textContent = `${L.selected}\u3000${selCount} / 5`
    const playBtn = app.querySelector<HTMLButtonElement>('[data-act="play-hand"]')
    if (playBtn) playBtn.disabled = selCount === 0 || game.handsLeft <= 0
    const discBtn = app.querySelector<HTMLButtonElement>('[data-act="discard-hand"]')
    if (discBtn) discBtn.disabled = selCount === 0 || game.discardsLeft <= 0
    const preview = game.previewSelectedHand()
    const nameEl = app.querySelector(".hand-preview-name")
    const chipsEl = app.querySelector(".pill-chips")
    const multEl = app.querySelector(".pill-mult")
    if (nameEl)
      nameEl.textContent = preview
        ? `${B.handName(preview.displayName)} ${L.level}${preview.level}`
        : L.choose
    if (chipsEl) chipsEl.textContent = String(preview ? preview.chips : 0)
    if (multEl) multEl.textContent = String(preview ? preview.mult : 0)
    for (const btn of app.querySelectorAll<HTMLButtonElement>('[data-act="use-cons"]')) {
      const item = (game.consumables as DeckRunLike[]).find(
        (c) => c.uid === Number(btn.dataset.uid)
      )
      btn.disabled = !item || !B.Consumables.canUseConsumable(item, game, selectedCards).ok
    }
    game.save()
  }

  const startStarRevive = (excludeCurrent = false) => {
    if (game.state !== "GAME_OVER" || game.revivedThisBlind) return
    const extra = excludeCurrent && reviveState.challenge ? [reviveState.challenge.repo] : []
    reviveState = { status: "loading", challenge: null, openedLink: false }
    render()
    void requestStarChallenge(extra)
      .then((challenge) => {
        if (game.state !== "GAME_OVER") return
        reviveState = { status: "ready", challenge, openedLink: false }
        render()
      })
      .catch(() => {
        if (game.state !== "GAME_OVER") return
        reviveState = { status: "error", challenge: null, openedLink: false }
        render()
      })
  }

  const markReviveOpened = () => {
    if (reviveState.challenge) reviveState = { ...reviveState, openedLink: true }
  }

  const verifyStarRevive = () => {
    const ch = reviveState.challenge
    if (!ch || reviveState.status === "checking" || game.state !== "GAME_OVER") return
    reviveState = { ...reviveState, status: "checking" }
    render()
    void verifyStarChallenge(ch.token).then((res) => {
      if (game.state !== "GAME_OVER") return
      if (res.ok) {
        markRepoClaimed(ch.repo)
        const out = game.reviveBlind()
        if (out.ok) {
          resetRevive()
          B.sound?.play("win")
          pop.showToast(L.reviveSuccess)
          transitionScreen(surface, "GAME_OVER", "PLAYING", () => {
            render()
            pop.shakeScreen(4)
          })
          return
        }
      }
      const nextStatus =
        res.reason === "restarred"
          ? "restarred"
          : res.reason === "not_found"
            ? "not_found"
            : "error"
      reviveState = { ...reviveState, status: nextStatus }
      if (nextStatus === "restarred") B.sound?.play("error")
      render()
    })
  }

  if (typeof document !== "undefined") {
    document.addEventListener(
      "visibilitychange",
      () => {
        if (
          !document.hidden &&
          game.state === "GAME_OVER" &&
          reviveState.openedLink &&
          reviveState.challenge &&
          reviveState.status !== "checking"
        ) {
          verifyStarRevive()
        }
      },
      { signal }
    )
  }

  const loadLeaderboard = async () => {
    if (!B.records?.hasLeaderboard()) return
    boardState = { loading: true, error: false, rows: boardState.rows }
    try {
      const rows = await B.records.fetchTop()
      boardState = { loading: false, error: false, rows: Array.isArray(rows) ? rows : [] }
    } catch {
      boardState = { loading: false, error: true, rows: [] }
    }
    const slot = surface.querySelector("[data-lb-slot]")
    if (slot) slot.innerHTML = renderBoardMarkup(B, boardState)
  }

  const closeModalAnimated = () => {
    if (!openModal || modalClosing) return
    const backdrop = surface.querySelector(".modal-backdrop")
    if (!backdrop || isReducedMotion()) {
      openModal = null
      renderModalsOnly()
      return
    }
    modalClosing = true
    backdrop.classList.add("closing")
    setTimeout(() => {
      modalClosing = false
      openModal = null
      renderModalsOnly()
    }, 175)
  }

  B.reorder = (isJoker: boolean, uid: number, target: number) => {
    const list: DeckRunLike[] = isJoker ? game.jokers : game.hand
    const from = list.findIndex((c) => c.uid === uid)
    const to = list.findIndex((c) => c.uid === target)
    if (from < 0 || to < 0 || from === to) return
    const before = B.positions()
    list.splice(to, 0, list.splice(from, 1)[0]!)
    B.sound?.play("cardSlide")
    render()
    B.settle(before)
  }

  surface.addEventListener("input", (e) => {
    const target = e.target as HTMLInputElement | null
    if (!target) return
    if (target.matches("[data-seed-input]")) {
      const clean = B.records ? B.records.sanitizeSeed(target.value) : target.value
      target.value = clean
      pendingSeed = clean
    } else if (target.matches("[data-initials-input]")) {
      target.value = B.records ? B.records.sanitizeInitials(target.value) : target.value
    }
  })

  surface.addEventListener("keydown", (raw) => {
    const e = raw as KeyboardEvent
    e.stopPropagation()
    const target = e.target as HTMLElement | null
    const inInput = Boolean(target?.matches("input, textarea, select"))
    if (e.key === "Escape") {
      e.preventDefault()
      if (pop.hasOpenRail()) pop.dismissRail()
      else if (openModal) closeModalAnimated()
      else close()
      return
    }
    if (inInput) {
      if (e.key === "Enter" && target?.matches("[data-seed-input]"))
        surface.querySelector<HTMLElement>('[data-act="start-run"]')?.click()
      else if (e.key === "Enter" && target?.matches("[data-initials-input]"))
        surface.querySelector<HTMLElement>('[data-act="submit-score"]')?.click()
      return
    }
    if ((e.key === "Enter" || e.key === " ") && target?.matches("div[data-act]")) {
      e.preventDefault()
      target.click()
      return
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === "KeyH" && game.state !== "START") {
      e.preventDefault()
      openModal = openModal === "hands" ? null : "hands"
      B.sound?.play("uiClick")
      renderModalsOnly()
      return
    }
    if (e.code === "KeyC" && game.state !== "START") {
      e.preventDefault()
      openModal = openModal === "deck" ? null : "deck"
      if (openModal === "deck") deckTab = game.state === "PLAYING" ? "remaining" : "full"
      B.sound?.play("uiClick")
      renderModalsOnly()
      return
    }
    if (e.code === "KeyL") {
      e.preventDefault()
      openModal = openModal === "records" ? null : "records"
      B.sound?.play("uiClick")
      renderModalsOnly()
      if (openModal === "records") void loadLeaderboard()
      return
    }
    if (openModal || game.state !== "PLAYING") return
    if (e.code.startsWith("Digit")) {
      const card = game.hand[Number(e.code.slice(5)) - 1]
      if (card) {
        e.preventDefault()
        game.toggleSelectCard(card.uid)
        B.sound?.play("cardSelect")
        syncCardSelection()
      }
      return
    }
    if (e.key === "Enter" && game.selectedIds.length > 0 && game.handsLeft > 0) {
      e.preventDefault()
      surface.querySelector<HTMLElement>('[data-act="play-hand"]')?.click()
    } else if (e.code === "KeyD" && game.selectedIds.length > 0 && game.discardsLeft > 0) {
      e.preventDefault()
      surface.querySelector<HTMLElement>('[data-act="discard-hand"]')?.click()
    } else if (e.code === "KeyR") {
      e.preventDefault()
      surface.querySelector<HTMLElement>('[data-act="sort-hand"][data-mode="rank"]')?.click()
    } else if (e.code === "KeyS") {
      e.preventDefault()
      surface.querySelector<HTMLElement>('[data-act="sort-hand"][data-mode="suit"]')?.click()
    }
  })

  surface.addEventListener("click", (e) => {
    const target = e.target as HTMLElement | null
    const cover = target?.closest<HTMLElement>(".cover")
    if (cover) {
      cover.focus({ preventScroll: true })
      pop.toggleRail(cover)
      return
    }
    const el = target?.closest<HTMLElement>("[data-act]")
    if (!el || (el.classList.contains("modal-backdrop") && target !== el)) return
    if ((el as HTMLButtonElement).disabled) return
    pop.dismissRail()
    handleUiAction(
      {
        B,
        surface,
        game,
        stage3d,
        readBonuses,
        pop,
        getPendingSeed: () => pendingSeed,
        setPendingSeed: (val) => {
          pendingSeed = val
        },
        setOpenModal: (val) => {
          openModal = val
        },
        setDeckTab: (val) => {
          deckTab = val
        },
        getSubmitting: () => submittingScore,
        setSubmitting: (val) => {
          submittingScore = val
        },
        setSubmittedRunSeed: (val) => {
          submittedRunSeed = val
        },
        render,
        renderModalsOnly,
        syncCardSelection,
        closeModalAnimated,
        loadLeaderboard,
        startStarRevive,
        markReviveOpened,
        verifyStarRevive
      },
      el
    )
  })

  render()
  return (initialSeed = "") => {
    B.sound?.startBgm()
    if (initialSeed && game.state === "START") {
      pendingSeed = B.records ? B.records.sanitizeSeed(initialSeed) : initialSeed
    }
    ;(surface.host as HTMLElement).scrollTo(0, 0)
    render()
  }
}
