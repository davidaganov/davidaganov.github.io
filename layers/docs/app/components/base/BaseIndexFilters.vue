<script setup lang="ts">
import { TactButton, TactPillGroup, TactTabStrip, type PillGroupOption } from "tact-ui"
import { SORT_ORDER, SOURCE_FILTER } from "@docs/types"

const props = withDefaults(
  defineProps<{
    sourceFilter: SOURCE_FILTER
    sortOrder: SORT_ORDER
    sortIcon: string
    allTags: string[]
    selectedTags: string[]
    hasActiveFilters: boolean
    titleKey?: string
    subtitleKey?: string
    showSourceTabs?: boolean
  }>(),
  {
    titleKey: "layout.navigation.menu.articles",
    subtitleKey: "",
    showSourceTabs: true
  }
)

const emit = defineEmits<{
  (e: "update:sourceFilter", value: SOURCE_FILTER): void
  (e: "toggleSort"): void
  (e: "toggleTag", tag: string): void
  (e: "reset"): void
}>()

const { t } = useI18n()

const sourceFilterTabs = computed(() => [
  { value: SOURCE_FILTER.ALL, label: t("global.labels.all") },
  { value: SOURCE_FILTER.HABR, label: t("layout.navigation.social.habr") },
  { value: SOURCE_FILTER.SITE, label: t("layout.navigation.social.site") }
])

const sourceFilterModel = computed({
  get: () => props.sourceFilter,
  set: (value: string) => {
    const tab = sourceFilterTabs.value.find((option) => option.value === value)
    if (tab) emit("update:sourceFilter", tab.value)
  }
})

const tagOptions = computed<PillGroupOption[]>(() =>
  props.allTags.map((tag) => ({
    value: tag,
    label: tag
  }))
)

const handleSort = () => {
  emit("toggleSort")
}

const handleTag = (tag: string) => {
  emit("toggleTag", tag)
}

const handleReset = () => {
  emit("reset")
}
</script>

<template>
  <div class="mb-4 flex flex-col gap-3 sm:mb-6">
    <div class="grid w-full items-center justify-between gap-x-4 gap-y-2 lg:grid-cols-[1fr_auto]">
      <h1 class="text-highlighted mb-4 text-4xl font-bold">
        {{ $t(props.titleKey) }}
      </h1>
      <p
        v-if="props.subtitleKey"
        class="text-muted row-start-2 text-sm md:max-w-11/12 lg:col-span-2"
      >
        {{ $t(props.subtitleKey) }}
      </p>

      <TactTabStrip
        v-if="props.showSourceTabs"
        v-model="sourceFilterModel"
        variant="segmented"
        rounded="sm"
        size="sm"
        :aria-label="$t('layout.navigation.menu.articles')"
        :options="sourceFilterTabs"
        :ui="{
          root: 'rounded-lg border border-black/8 bg-black/2 dark:border-white/8 dark:bg-white/2 py-0.5 px-1',
          tab: 'rounded-md px-3 py-1.5 text-xs font-medium aria-selected:text-primary-600 dark:aria-selected:text-white aria-[selected=false]:text-muted aria-[selected=false]:hover:text-primary-500 dark:aria-[selected=false]:hover:text-white',
          indicator: 'rounded-md bg-black/5 dark:bg-white/8'
        }"
      />
    </div>

    <TactPillGroup
      v-if="props.allTags.length"
      variant="soft"
      :options="tagOptions"
      :selected-values="props.selectedTags"
      @toggle="handleTag"
    >
      <template #leading>
        <TactButton
          variant="ghost"
          size="xs"
          icon
          :class="
            props.sortOrder === SORT_ORDER.DESC ? 'text-primary-600 dark:text-white' : 'text-muted'
          "
          :aria-label="$t('pages.articles.sort.newest')"
          @click="handleSort"
        >
          <Icon
            :name="props.sortIcon"
            class="size-4 shrink-0"
          />
        </TactButton>
      </template>

      <template #trailing>
        <TactButton
          v-if="props.hasActiveFilters"
          variant="ghost"
          size="xs"
          icon
          class="ml-auto"
          :aria-label="$t('global.actions.clearAll')"
          @click="handleReset"
        >
          <Icon
            name="i-lucide-x"
            class="size-4 shrink-0"
          />
        </TactButton>
      </template>
    </TactPillGroup>
  </div>
</template>
