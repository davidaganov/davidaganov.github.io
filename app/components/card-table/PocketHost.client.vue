<script setup lang="ts">
import { Icon } from "#components"
import type { SupabaseClient } from "@supabase/supabase-js"
import { TactScrollBlock } from "tact-ui"
import PocketBonusToast from "@app/components/card-table/PocketBonusToast.vue"
import { DECK_BONUS_TOTAL, usePocket } from "@app/composables/usePocket"
import { usePortfolioTheme } from "@app/composables/usePortfolioTheme"
import { createLeaderboardClient } from "@app/utils/deck/leaderboard"

type OpenTable = (seed?: string) => void

const route = useRoute()
const nuxtApp = useNuxtApp()
const supabase = nuxtApp.$supabase as SupabaseClient | undefined
const { locale } = useI18n()
const { state, isSupported, hydrate, openDeck, claimBonus, dismissToast } = usePocket()
const { isDark } = usePortfolioTheme()

const table = useTemplateRef("table")
const surface = useTemplateRef("surface")
const failed = ref(false)
const closing = ref(false)

const leaderboard = createLeaderboardClient(supabase)
const lifecycle = new AbortController()
let instance: Promise<OpenTable> | undefined
let toastTimer: ReturnType<typeof setTimeout> | null = null
let closeTimer: ReturnType<typeof setTimeout> | null = null

const close = () => {
  const el = table.value
  if (!el?.open || closing.value) return
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  if (reduced) {
    el.close()
    return
  }
  closing.value = true
  closeTimer = setTimeout(() => {
    closing.value = false
    el.close()
  }, 200)
}

const receive = (data: { active: boolean; hide: boolean }) => {
  if (data.hide) close()
  try {
    if (data.active) sessionStorage.setItem("pocket.active", "1")
    else sessionStorage.removeItem("pocket.active")
  } catch {
    /* storage unavailable */
  }
}

const loadTable = async (): Promise<OpenTable> => {
  if (!surface.value) throw new Error("Missing Deck surface")
  const [{ mount }, { createDeckStage3d }] = await Promise.all([
    import("@app/utils/deck/mount"),
    import("@app/utils/deck/stage3d")
  ])
  const stage3d = createDeckStage3d(lifecycle.signal)
  return mount(
    surface.value,
    {
      status: receive,
      close,
      locale: locale.value,
      getBonuses: () => state.value.bonuses,
      leaderboard,
      stage3d
    },
    lifecycle.signal
  )
}

const open = async (seed = "") => {
  if (!isSupported.value) return
  failed.value = false
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
  closing.value = false
  dismissToast()
  if (!table.value?.open) table.value?.showModal()
  try {
    instance ??= loadTable()
    const activate = await instance
    activate(seed)
    surface.value?.focus({ preventScroll: true })
  } catch (error) {
    if (lifecycle.signal.aborted) return
    console.error(error)
    instance = undefined
    failed.value = true
  }
}

const handleOpen = () => {
  void open()
}

const checkRouteBonus = (path: string) => {
  if (!isSupported.value || !state.value.discovered) return
  if (/\/projects(?:\/|$)/.test(path)) claimBonus("projects")
  else if (/\/articles(?:\/|$)/.test(path)) claimBonus("articles")
  else if (/\/feed(?:\/|$)/.test(path)) claimBonus("feed")
}

watch(isSupported, (supported) => {
  if (!supported) {
    dismissToast()
    close()
  }
})

watch(
  () => state.value.openRequest,
  (req) => {
    if (req > 0) void open()
  }
)

watch(
  () => route.path,
  (path) => checkRouteBonus(path)
)

watch(
  () => state.value.toast?.id,
  (id) => {
    if (toastTimer) clearTimeout(toastTimer)
    if (!id) return
    toastTimer = setTimeout(() => dismissToast(), 6500)
  }
)

onMounted(() => {
  hydrate()
  if (!isSupported.value) return
  checkRouteBonus(route.path)
  const rawSeed = typeof route.query.seed === "string" ? route.query.seed.trim() : ""
  if (/^[A-Za-z0-9_-]{1,12}$/.test(rawSeed)) {
    state.value.discovered = true
    void open(rawSeed.toUpperCase())
    return
  }
  try {
    if (sessionStorage.getItem("pocket.active")) {
      instance = loadTable()
      instance.catch(() => {
        instance = undefined
      })
    }
  } catch {
    /* storage unavailable */
  }
})

onBeforeUnmount(() => {
  if (toastTimer) clearTimeout(toastTimer)
  if (closeTimer) clearTimeout(closeTimer)
  lifecycle.abort()
})
</script>

<template>
  <PocketBonusToast
    :toast="isSupported ? state.toast : null"
    :locale="locale"
    @open="openDeck"
    @dismiss="dismissToast"
  />

  <button
    v-if="isSupported && state.discovered"
    class="chip"
    type="button"
    :aria-label="$t('pocket.title')"
    @click="handleOpen"
  >
    {{ $t("pocket.title") }}
    <span
      v-if="state.bonuses.length"
      class="chip-count"
    >
      {{ state.bonuses.length }}/{{ DECK_BONUS_TOTAL }}
    </span>
  </button>

  <dialog
    ref="table"
    class="pocket-table"
    :class="{ closing }"
    :lang="locale"
    :aria-label="$t('pocket.title')"
    @cancel.prevent="close"
  >
    <button
      class="leave"
      :aria-label="$t('pocket.close')"
      @click="close"
    >
      <Icon
        name="i-lucide-x"
        class="size-4"
      />
    </button>
    <TactScrollBlock
      width="100%"
      height="100%"
      orientation="vertical"
      class="surface-scroll"
    >
      <div
        ref="surface"
        class="surface"
        tabindex="-1"
        :data-light="!isDark"
      />
    </TactScrollBlock>
    <button
      v-if="failed"
      class="chip retry"
      @click="handleOpen"
    >
      {{ $t("pocket.retry") }}
    </button>
  </dialog>
</template>

<style scoped src="./pocketHost.css" />
