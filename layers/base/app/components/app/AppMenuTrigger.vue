<script setup lang="ts">
import { TactProvider } from "tact-ui"
import PortfolioHomeMenu from "@app/components/portfolio-home/PortfolioHomeMenu.vue"
import { portfolioTactTheme } from "@app/config/tact-theme"
import { usePortfolioTheme } from "@app/composables/usePortfolioTheme"

const { isDark } = usePortfolioTheme()
</script>

<template>
  <TactProvider
    v-bind="portfolioTactTheme"
    :scheme="isDark ? 'dark' : 'light'"
    link-component="RouterLink"
  >
    <PortfolioHomeMenu />
  </TactProvider>
</template>
