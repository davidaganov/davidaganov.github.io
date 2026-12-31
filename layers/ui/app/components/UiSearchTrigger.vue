<script setup lang="ts">
import { onMounted, ref } from "vue"
import { TactButton } from "tact-ui"
import { useCommandPalette } from "@base/composables/useCommandPalette"

const { toggle } = useCommandPalette()
const shortcutLabel = ref("Ctrl K")

const handleOpen = () => {
  toggle()
}

onMounted(() => {
  const uaData = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData
  const platform = uaData?.platform || navigator.platform || navigator.userAgent
  if (/mac|iphone|ipad|ipod/i.test(platform)) {
    shortcutLabel.value = "⌘K"
  }
})
</script>

<template>
  <div class="flex items-center">
    <button
      type="button"
      class="group text-body-md hover:text-fg focus-visible:ring-primary hidden h-(--ui-button-height-md) w-44 max-w-full cursor-pointer items-center justify-between gap-2 rounded-(--ui-input-radius) border border-black/10 bg-black/5 px-3 text-gray-700 transition-all hover:bg-black/10 focus-visible:ring-2 focus-visible:outline-none sm:flex md:w-52 lg:w-60 dark:border-white/20 dark:bg-white/10 dark:text-white/80 dark:hover:bg-white/15"
      :title="$t('layout.a11y.openSearchPalette')"
      @click="handleOpen"
    >
      <span class="flex min-w-0 items-center gap-2">
        <Icon
          name="lucide:search"
          class="text-fg-400 group-hover:text-fg size-3.5 shrink-0 transition-colors"
        />
        <span class="text-fg-500 group-hover:text-fg truncate transition-colors">
          {{ $t("global.actions.search") }}
        </span>
      </span>

      <kbd
        class="border-border-200 bg-surface text-fg-500 shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium shadow-xs"
      >
        {{ shortcutLabel }}
      </kbd>
    </button>

    <TactButton
      variant="ghost"
      size="md"
      class="overflow-hidden sm:hidden"
      icon
      :title="$t('layout.a11y.openSearchPalette')"
      :aria-label="$t('layout.a11y.openSearchPalette')"
      @click="handleOpen"
    >
      <Icon
        name="lucide:search"
        class="size-4"
      />
    </TactButton>
  </div>
</template>
