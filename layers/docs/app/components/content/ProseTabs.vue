<script setup lang="ts">
import { TactTabs } from "tact-ui"
interface ProseTabItem {
  label: string
  value?: string
  slot?: string
  content?: string
}

const props = withDefaults(
  defineProps<{
    items?: ProseTabItem[]
    defaultValue?: string
    modelValue?: string
    ui?: Record<string, string>
  }>(),
  {
    defaultValue: "0",
    modelValue: undefined,
    items: () => [],
    ui: () => ({})
  }
)

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void
}>()

const tabItems = computed(() =>
  props.items.map((item, index) => ({
    ...item,
    value: item.value ?? String(index),
    slot: item.slot ?? `tab-${index}`
  }))
)

const internalValue = ref(props.defaultValue)

const activeValue = computed({
  get: () => props.modelValue ?? internalValue.value,
  set: (value) => {
    if (props.modelValue === undefined) {
      internalValue.value = value
    }
    emit("update:modelValue", value)
  }
})

const tabsUi = computed(() => ({
  root: props.ui.list ?? "mr-auto border-black/8 bg-black/2 dark:border-white/8 dark:bg-white/2",
  tab:
    props.ui.trigger ??
    "px-3 text-muted aria-selected:text-primary-800 dark:aria-selected:text-white",
  indicator: props.ui.indicator ?? "border-0 bg-black/5 shadow-none dark:bg-white/8"
}))
</script>

<template>
  <TactTabs
    v-model="activeValue"
    class="w-full"
    variant="segmented"
    rounded="sm"
    :options="tabItems"
    :ui="tabsUi"
  >
    <template #panel="{ item }">
      <div :class="props.ui.content">
        <slot
          :name="item.slot"
          :item="item"
        >
          <div
            v-if="item.content"
            class="text-muted text-sm"
          >
            {{ item.content }}
          </div>
        </slot>
      </div>
    </template>
  </TactTabs>
</template>
