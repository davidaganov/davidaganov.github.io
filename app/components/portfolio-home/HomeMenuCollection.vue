<script setup lang="ts">
import { TactButton } from "tact-ui"
import { useSidebarCollection } from "@docs/composables/useSidebarCollection"
import type { SidebarCollectionItem } from "@docs/types"

const props = defineProps<{ item: SidebarCollectionItem }>()
const emit = defineEmits<{ navigate: [] }>()
const localePath = useLocalePath()
const { items, submenuPanelId, expandableLabel, submenuVisible, toggleOpen } =
  await useSidebarCollection(props.item)
const indexPath = computed(() =>
  props.item.indexPage !== false && props.item.pathPrefix
    ? localePath(props.item.pathPrefix)
    : undefined
)
const selectCollection = () => {
  if (indexPath.value) emit("navigate")
  else toggleOpen()
}
</script>

<template>
  <div v-if="items.length">
    <div class="flex items-center gap-1">
      <TactButton
        variant="ghost"
        :to="indexPath"
        class="text-fg flex-1 justify-start font-medium max-md:text-slate-600 dark:max-md:text-slate-400"
        :aria-expanded="indexPath ? undefined : submenuVisible"
        @click="selectCollection"
      >
        <Icon
          v-if="item.icon"
          :name="item.icon"
          class="size-4"
        />
        {{ $t(item.label) }}
      </TactButton>
      <TactButton
        v-if="item.collapsible"
        icon
        variant="ghost"
        class="text-fg-500"
        :aria-expanded="submenuVisible"
        :aria-controls="submenuPanelId"
        :aria-label="expandableLabel"
        @click="toggleOpen"
      >
        <Icon
          name="i-lucide-chevron-down"
          class="size-4 transition-transform"
          :class="{ '-rotate-90': !submenuVisible }"
        />
      </TactButton>
    </div>
    <div
      v-show="submenuVisible"
      :id="submenuPanelId"
      class="border-border-200 ml-5 flex flex-col border-l pl-2"
    >
      <TactButton
        v-for="page in items"
        :key="page.to"
        variant="ghost"
        :to="localePath(page.to)"
        class="text-fg-700 justify-start font-normal"
        @click="emit('navigate')"
      >
        <Icon
          :name="page.icon"
          class="size-4 shrink-0"
        />
        <span class="truncate">{{ page.label }}</span>
      </TactButton>
    </div>
  </div>
</template>
