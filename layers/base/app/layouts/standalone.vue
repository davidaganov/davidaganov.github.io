<script setup lang="ts">
import { TactButton, TactProvider } from "tact-ui"
import PortfolioHomePalette from "@app/components/portfolio-home/PortfolioHomePalette.vue"
import PortfolioHomeMenu from "@app/components/portfolio-home/PortfolioHomeMenu.vue"
import { portfolioTactTheme } from "@app/config/tact-theme"
import { usePortfolioTheme } from "@app/composables/usePortfolioTheme"
import { ROUTE_PATH } from "@base/types"

const { isDark } = usePortfolioTheme()
const route = useRoute()
const localePath = useLocalePath()
</script>

<template>
  <div class="min-h-dvh bg-white text-gray-900 dark:bg-[#060a15] dark:text-gray-100">
    <TactProvider
      v-bind="portfolioTactTheme"
      :scheme="isDark ? 'dark' : 'light'"
      link-component="RouterLink"
    >
      <header
        class="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 pt-6 sm:px-6 sm:pt-8"
      >
        <TactButton
          variant="ghost"
          :to="localePath(ROUTE_PATH.HOME)"
          class="-ml-2 h-8 gap-2 bg-transparent px-2 text-sm font-medium text-gray-500 hover:bg-black/5 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200"
        >
          <Icon
            name="i-lucide-arrow-left"
            class="size-5"
          />
          {{ $t("layout.standalone.backToSite") }}
        </TactButton>
        <PortfolioHomeMenu />
      </header>
      <main
        id="main-content"
        tabindex="-1"
        class="mt-4 outline-none"
      >
        <slot />
      </main>
      <PortfolioHomePalette v-if="!route.path.includes('/resume')" />
    </TactProvider>
  </div>
</template>
