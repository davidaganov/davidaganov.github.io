<script setup lang="ts">
import { h, resolveComponent } from "vue"
import { TactButton, TactEmptyState } from "tact-ui"
import { useDocsSectionEntry } from "@docs/composables/docs/useDocsSectionEntry"

const INBOX_ICON = () => h(resolveComponent("Icon"), { name: "i-lucide-inbox", class: "size-6" })

const { localizedPath: aboutEntryPath } = useDocsSectionEntry("about")
</script>

<template>
  <TactEmptyState
    class="rounded-xl border border-black/10 bg-black/3 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
    :icon="INBOX_ICON"
    :title="$t('pages.home.fallback.title')"
    :description="$t('pages.home.fallback.description')"
  >
    <template #action>
      <TactButton
        variant="soft"
        color="primary"
        :to="aboutEntryPath"
      >
        {{ $t("pages.home.fallback.cta") }}
      </TactButton>
    </template>
  </TactEmptyState>
</template>
