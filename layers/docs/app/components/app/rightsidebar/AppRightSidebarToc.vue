<script setup lang="ts">
import { TactTableOfContents, type TableOfContentsItem } from "tact-ui"

interface ContentHeading {
  id: string
  text: string
  children?: ContentHeading[]
}

interface ContentToc {
  links?: ContentHeading[]
}

type ContentPage = { body?: { toc?: ContentToc }; toc?: ContentToc }
const props = defineProps<{ page?: unknown }>()

const flattenLinks = (links: ContentHeading[], depth = 0): TableOfContentsItem[] =>
  links.flatMap((link) => [
    { id: link.id, label: link.text, depth },
    ...flattenLinks(link.children ?? [], depth + 1)
  ])

const items = computed(() => {
  if (!props.page || typeof props.page !== "object") return []
  const page = props.page as ContentPage
  const links = page.body?.toc?.links ?? page.toc?.links
  return flattenLinks(Array.isArray(links) ? links : [])
})
</script>

<template>
  <div
    class="rounded-xl border border-black/15 bg-white/20 p-4 dark:border-white/5 dark:bg-white/3"
  >
    <div class="text-muted text-xs font-semibold tracking-wider uppercase">
      {{ $t("global.labels.onThisPage") }}
    </div>
    <TactTableOfContents
      v-if="items.length"
      :items="items"
      :label="$t('global.labels.onThisPage')"
      :ui="{
        root: 'mt-3',
        rail: 'bg-black/10 dark:bg-white/10',
        indicator: 'bg-primary-800 dark:bg-primary-400',
        link: 'text-black/50 hover:bg-black/5 hover:text-gray-900 dark:text-muted dark:hover:bg-white/5 dark:hover:text-white',
        active: 'text-black/70 dark:text-white'
      }"
    />
    <div
      v-else
      class="text-muted mt-3 text-sm"
    >
      �
    </div>
  </div>
</template>
