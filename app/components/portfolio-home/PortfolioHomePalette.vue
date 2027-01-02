<script setup lang="ts">
import { Icon } from "#components"
import { TactCommandPalette } from "tact-ui"
import { usePocket } from "@app/composables/usePocket"
import { useCommandPalette } from "@base/composables/useCommandPalette"
import { useDocsSearch } from "@docs/composables/docs/useDocsSearch"
import { type DocsSearchResult, TYPE_PAGE } from "@docs/types"

const { isOpen, query, selectedIndex, toggle, close, navigateUp, navigateDown, resetSelection } =
  useCommandPalette()
const { flatResults, grouped, isLoading } = useDocsSearch(query)
const router = useRouter()
const localePath = useLocalePath()
const { t } = useI18n()
const { claimBonus } = usePocket()

const categoryOrder = [
  TYPE_PAGE.SITE,
  TYPE_PAGE.DOCS,
  TYPE_PAGE.ARTICLE,
  TYPE_PAGE.PROJECT,
  TYPE_PAGE.TEMPLATE
] as const

const categoryLabels = computed<Record<TYPE_PAGE, string>>(() => ({
  [TYPE_PAGE.SITE]: t("layout.navigation.sections.site"),
  [TYPE_PAGE.DOCS]: t("layout.navigation.sections.docs"),
  [TYPE_PAGE.ARTICLE]: t("layout.navigation.menu.articles"),
  [TYPE_PAGE.PROJECT]: t("layout.navigation.menu.projects"),
  [TYPE_PAGE.TEMPLATE]: t("layout.navigation.menu.templates")
}))

const toDisplayItem = (result: DocsSearchResult) => ({
  id: result.path,
  title: result.title,
  subtitle: result.breadcrumb.join(" / "),
  icon: () => h(Icon, { name: result.icon || "i-lucide-file-text" })
})

const items = computed(() => flatResults.value.map(toDisplayItem))

const groups = computed(() => {
  let offset = 0
  return categoryOrder.flatMap((category) => {
    const entries = grouped.value[category] ?? []
    if (!entries.length) return []
    const mapped = entries.map((result) => ({
      item: toDisplayItem(result),
      index: offset++
    }))
    return [
      {
        category: categoryLabels.value[category],
        items: mapped
      }
    ]
  })
})
const labels = computed(() => ({
  title: t("components.cmd.title"),
  description: t("components.cmd.description"),
  placeholder: t("components.cmd.placeholder"),
  clear: t("components.cmd.clear"),
  emptyTitle: t("components.cmd.empty"),
  emptyDescription: "",
  noResultsTitle: t("components.cmd.noResults"),
  noResultsDescription: t("components.cmd.retry"),
  hintNavigate: t("components.cmd.hints.navigate"),
  hintSelect: t("components.cmd.hints.select"),
  hintClose: t("components.cmd.hints.close"),
  itemSingular: "",
  itemPlural: ""
}))
const select = (item: { id: string }) => {
  if (query.value.trim()) claimBonus("search")
  void router.push(localePath(item.id))
  close()
}
const selectCurrent = () => {
  const item = items.value[selectedIndex.value]
  if (item) select(item)
}
watch(query, resetSelection)
watch(isOpen, (open) => {
  if (!open) close()
})
</script>

<template>
  <TactCommandPalette
    v-model:open="isOpen"
    v-model:query="query"
    v-model:selected-index="selectedIndex"
    :labels="labels"
    :items="items"
    :grouped-items="groups"
    :loading="isLoading"
    @toggle="toggle"
    @navigate-up="navigateUp(items.length)"
    @navigate-down="navigateDown(items.length)"
    @select="select"
    @select-current="selectCurrent"
  />
</template>
