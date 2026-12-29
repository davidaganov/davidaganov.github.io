<script setup lang="ts">
import { useMediaQuery, usePreferredReducedMotion, useMounted } from "@vueuse/core"
import { useCommandPalette } from "@base/composables/useCommandPalette"
import { useExperience } from "@base/composables/useExperience"
import { useDocsSectionEntry } from "@docs/composables/docs/useDocsSectionEntry"
import FaultyTerminal from "@ui/components/bits/FaultyTerminal.vue"
import PortfolioHomeMenu from "./PortfolioHomeMenu.vue"
import { TactButton, TactSwitch } from "tact-ui"
import HomeLight from "@docs/components/base/BaseLight.vue"
import { ROUTE_PATH } from "@base/types"

const { t } = useI18n()
const { frontendYears } = useExperience()
const { toggle } = useCommandPalette()
const { localizedPath: aboutEntryPath } = useDocsSectionEntry("about")

const isDesktop = useMediaQuery("(min-width: 768px)", { ssrWidth: 768 })

const mounted = useMounted()
const motion = usePreferredReducedMotion()

const animationEnabled = useCookie<boolean>("animation_enabled", {
  default: () => true,
  maxAge: 60 * 60 * 24 * 365,
  sameSite: "lax",
  path: ROUTE_PATH.HOME
})

const backgroundVisible = ref(false)
const failed = ref(false)
const name = computed(() => t("global.name"))
const canAnimate = computed(() => isDesktop.value && motion.value !== "reduce")
const showAnimation = computed(() => canAnimate.value && animationEnabled.value)

watch(showAnimation, () => {
  failed.value = false
  backgroundVisible.value = false
})

const scrollToLinks = () => {
  const element = document.getElementById("links-section")
  if (element) {
    element.scrollIntoView({ behavior: "smooth" })
  }
}

const handleTerminalFailure = () => {
  backgroundVisible.value = false
  failed.value = true
}

const handleTerminalReady = () => {
  backgroundVisible.value = true
}
</script>

<template>
  <div
    class="relative flex h-screen min-h-[500px] w-full flex-col items-center justify-center bg-white p-8 dark:bg-[#060a15]"
  >
    <div class="absolute top-6 right-6 z-20 flex items-center gap-2">
      <div
        v-if="mounted && canAnimate"
        class="flex items-center gap-2"
      >
        <TactSwitch
          v-model="animationEnabled"
          :aria-label="$t('pages.home.backgroundAnimation')"
          :title="$t('pages.home.backgroundAnimation')"
          :ui="{
            track: 'bg-black/10! dark:bg-white/10! border border-black/10! dark:border-white/20!',
            thumb: 'bg-gray-700 dark:bg-white'
          }"
        />
        <Icon
          class="size-4 text-gray-500 dark:text-white/70"
          :name="animationEnabled ? 'i-lucide-zap' : 'i-lucide-zap-off'"
        />
      </div>
      <PortfolioHomeMenu />
    </div>

    <div
      class="absolute inset-0 overflow-hidden transition-opacity duration-500"
      :class="backgroundVisible ? 'md:opacity-0' : 'md:opacity-100'"
    >
      <HomeLight
        class="top-0! z-10"
        :light="0.4"
      />
      <svg
        class="absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            width="60"
            height="60"
            patternUnits="userSpaceOnUse"
            id="home-grid"
          >
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke-width="1.5"
              class="stroke-[rgba(124,58,237,0.45)] dark:stroke-[rgba(184,126,239,0.25)]"
            />
          </pattern>

          <radialGradient
            cx="50%"
            cy="50%"
            r="50%"
            id="home-vignette"
          >
            <stop
              offset="40%"
              stop-color="currentColor"
              class="text-white dark:text-[#0b0b0b]"
              stop-opacity="0"
            />
            <stop
              offset="100%"
              stop-color="currentColor"
              class="text-white dark:text-[#0b0b0b]"
              stop-opacity="0.3"
              style="stop-opacity: 0.3"
            />
          </radialGradient>
        </defs>

        <rect
          width="100%"
          height="100%"
          fill="url(#home-grid)"
        />

        <rect
          width="100%"
          height="100%"
          fill="url(#home-vignette)"
        />
      </svg>
    </div>

    <div
      v-if="mounted && showAnimation && !failed"
      class="absolute inset-0 z-1 overflow-hidden transition-opacity duration-300 ease-out"
      :class="backgroundVisible ? 'opacity-100' : 'opacity-0'"
    >
      <FaultyTerminal
        @ready="handleTerminalReady"
        @failed="handleTerminalFailure"
      />
      <div
        class="pointer-events-none absolute inset-0 bg-white/20 backdrop-blur-[1px] dark:bg-black/35"
      />
    </div>

    <div class="relative z-10 flex max-w-3xl flex-col items-center text-center">
      <h1
        class="mb-5 pb-2 text-4xl font-bold tracking-tight whitespace-pre-wrap text-black sm:text-7xl lg:text-8xl dark:bg-linear-to-r dark:from-white dark:to-white/60 dark:bg-clip-text dark:text-transparent"
        :class="{ typing: animationEnabled }"
        :style="{ '--characters': name.length }"
        :aria-label="name"
      >
        <span
          v-for="(letter, index) in name"
          :key="index"
          :style="{ '--position': index + 1 }"
        >
          {{ letter }}
        </span>
      </h1>

      <p class="max-w-3xl text-lg text-balance text-gray-900 sm:text-xl dark:text-gray-400">
        {{ $t("pages.home.description", { frontendYears }) }}
      </p>

      <div class="mt-10 flex gap-4">
        <TactButton
          variant="outline"
          size="lg"
          class="group relative inline-flex items-center justify-center gap-0 overflow-hidden rounded-lg border border-black/20 bg-white/25 px-8 py-3 text-base font-medium text-gray-900 backdrop-blur-md transition-all duration-300 hover:bg-white/10 hover:shadow-lg dark:border-white/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 dark:hover:shadow-[0_0_20px_rgba(184,126,239,0.3)]"
          :to="aboutEntryPath"
        >
          <span class="mr-2">{{ $t("pages.home.getStarted") }}</span>
          <Icon
            name="i-lucide-arrow-right"
            class="size-5 transition-transform group-hover:translate-x-1"
          />
          <div
            class="from-primary-500/20 absolute inset-0 -z-10 bg-linear-to-r to-purple-600/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        </TactButton>

        <TactButton
          variant="ghost"
          size="lg"
          class="group hidden items-center justify-center gap-0 rounded-lg border border-black/20 bg-white/25 px-4 py-3 font-normal text-gray-600 backdrop-blur-md transition-colors hover:border-white/20 hover:bg-white/10 hover:text-gray-900 md:flex dark:border-white/10 dark:bg-black/20 dark:text-gray-400 dark:hover:border-white/20 dark:hover:bg-white/5 dark:hover:text-white"
          @click="toggle"
        >
          <Icon
            name="i-lucide-command"
            class="mr-2 size-4"
          />
          <span class="text-sm">Ctrl+K</span>
        </TactButton>
      </div>
    </div>

    <div class="absolute right-0 bottom-5 left-0 z-20 flex justify-center">
      <TactButton
        variant="ghost"
        class="group focus-visible:ring-primary-400/40 flex h-auto flex-col items-center gap-2 py-2 text-gray-900 transition-colors duration-300 hover:bg-transparent hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:outline-none dark:text-gray-400/80 dark:hover:bg-transparent dark:hover:text-white"
        aria-label="Scroll to links"
        @click="scrollToLinks"
      >
        <span class="text-[10px] font-medium tracking-[0.28em] uppercase opacity-60">
          {{ $t("pages.home.scrollDown") }}
        </span>
        <Icon
          name="i-lucide-chevron-down"
          class="size-4 opacity-60 transition-all duration-300 group-hover:opacity-90 motion-safe:animate-[bounce_1.6s_ease-in-out_infinite] motion-safe:group-hover:translate-y-0.5"
        />
      </TactButton>
    </div>
  </div>
</template>

<style scoped>
@media (min-width: 768px) and (prefers-reduced-motion: no-preference) {
  .typing span {
    animation: type-letter calc(var(--position) * 100ms) step-end backwards;
  }

  .typing::after {
    content: "_";
    animation: hide-cursor calc(var(--characters) * 100ms) step-end forwards;
  }
}

@keyframes type-letter {
  from {
    font-size: 0;
    letter-spacing: 0;
  }
}

@keyframes hide-cursor {
  to {
    font-size: 0;
    letter-spacing: 0;
  }
}
</style>
