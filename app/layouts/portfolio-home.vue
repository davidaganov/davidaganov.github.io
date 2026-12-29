<script setup lang="ts">
import { TactProvider } from "tact-ui"
import { portfolioTactTheme } from "@app/config/tact-theme"
import { usePortfolioTheme } from "@app/composables/usePortfolioTheme"
import PortfolioHomeFooter from "@app/components/portfolio-home/PortfolioHomeFooter.vue"
import PortfolioHomePalette from "@app/components/portfolio-home/PortfolioHomePalette.vue"

const { isDark } = usePortfolioTheme()
</script>

<template>
  <div>
    <TactProvider
      v-bind="portfolioTactTheme"
      :scheme="isDark ? 'dark' : 'light'"
      link-component="RouterLink"
    >
      <main
        tabindex="-1"
        class="outline-none"
        id="main-content"
      >
        <slot />
      </main>
      <PortfolioHomeFooter />
      <PortfolioHomePalette />
    </TactProvider>
  </div>
</template>
