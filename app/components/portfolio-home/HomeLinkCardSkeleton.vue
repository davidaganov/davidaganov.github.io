<script setup lang="ts">
import { TactCard, TactSkeletonLine } from "tact-ui"
</script>

<template>
  <TactCard
    variant="outlined"
    aria-hidden="true"
    class="flex items-center gap-3 px-5 py-4"
    :padding="false"
  >
    <TactSkeletonLine class="size-10 shrink-0 rounded-lg" />

    <div class="min-w-0 flex-1 space-y-2">
      <TactSkeletonLine class="h-4 w-24" />
      <TactSkeletonLine class="h-3 w-40 max-w-full" />
    </div>

    <TactSkeletonLine class="size-4 shrink-0 rounded-sm" />
  </TactCard>
</template>
