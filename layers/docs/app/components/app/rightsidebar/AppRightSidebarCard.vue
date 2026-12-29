<script setup lang="ts">
import { TactCard } from "tact-ui"
</script>

<template>
  <TactCard
    variant="outlined"
    :padding="false"
    class="rounded-xl border border-black/15 bg-white/20 p-4 dark:border-white/5 dark:bg-white/3"
  >
    <slot />
  </TactCard>
</template>
