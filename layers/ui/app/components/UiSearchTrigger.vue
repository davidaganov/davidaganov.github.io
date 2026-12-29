<script setup lang="ts">
import { TactCommandPaletteTrigger } from "tact-ui"
import { useCommandPalette } from "@base/composables/useCommandPalette"

const { toggle } = useCommandPalette()

const handleOpen = () => {
  toggle()
}
</script>

<template>
  <TactCommandPaletteTrigger
    :placeholder="$t('global.actions.search')"
    :title="$t('layout.a11y.openSearchPalette')"
    :mobile-label="$t('layout.a11y.openSearchPalette')"
    @open="handleOpen"
  />
</template>
