<script setup lang="ts">
import { TactCollapse, TactRange } from "tact-ui"
const attraction = defineModel<number>("attraction", { default: 70 })
const repulsion = defineModel<number>("repulsion", { default: 70 })
const linkPull = defineModel<number>("linkPull", { default: 70 })
const nodeGap = defineModel<number>("nodeGap", { default: 25 })
const labelFade = defineModel<number>("labelFade", { default: 100 })
const nodeSize = defineModel<number>("nodeSize", { default: 50 })
const linkThickness = defineModel<number>("linkThickness", { default: 50 })

const forceItems = [
  { key: "attraction" as const, labelKey: "docs.graph.forcesAttraction" },
  { key: "repulsion" as const, labelKey: "docs.graph.forcesRepulsion" },
  { key: "linkPull" as const, labelKey: "docs.graph.forcesLink" },
  { key: "nodeGap" as const, labelKey: "docs.graph.forcesDistance" }
]

const displayItems = [
  { key: "labelFade" as const, labelKey: "docs.graph.displayLabelFade" },
  { key: "nodeSize" as const, labelKey: "docs.graph.displayNodeSize" },
  { key: "linkThickness" as const, labelKey: "docs.graph.displayLinkThickness" }
]

const groups = [
  { title: "docs.graph.forcesTitle", items: forceItems },
  { title: "docs.graph.displayTitle", items: displayItems }
]

const models = { attraction, repulsion, linkPull, nodeGap, labelFade, nodeSize, linkThickness }

const updateSetting = (key: keyof typeof models, value: number | [number, number]) => {
  if (typeof value === "number") models[key].value = value
}
</script>

<template>
  <div
    class="max-lg:mx-3 max-lg:mb-3 max-lg:max-h-[40dvh] max-lg:min-h-0 max-lg:shrink-0 lg:pointer-events-none lg:absolute lg:inset-0 lg:z-20"
  >
    <div
      class="pointer-events-auto w-auto overflow-x-hidden overflow-y-auto rounded-xl border border-black/15 bg-(--ui-bg)/92 shadow-lg backdrop-blur-md max-lg:max-h-full lg:absolute lg:inset-x-auto lg:top-5 lg:right-5 lg:bottom-auto lg:left-auto lg:max-h-[min(50dvh,calc(100%-2.5rem))] lg:w-[min(18rem,calc(100%-1.5rem))] lg:bg-(--ui-bg)/88 dark:border-white/12 dark:bg-(--ui-bg)/80"
    >
      <TactCollapse
        v-for="group in groups"
        :key="group.title"
        :summary="$t(group.title)"
        class="border-black/10 not-first:border-t dark:border-white/10"
      >
        <div class="space-y-4">
          <div
            v-for="item in group.items"
            :key="item.key"
            class="space-y-2"
          >
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-medium text-gray-600 dark:text-gray-400">
                {{ $t(item.labelKey) }}
              </span>
              <span class="text-[10px] text-gray-400">{{ models[item.key].value }}%</span>
            </div>
            <TactRange
              :model-value="models[item.key].value"
              :label="$t(item.labelKey)"
              mode="single"
              :min="0"
              :max="100"
              @update:model-value="updateSetting(item.key, $event)"
            />
          </div>
        </div>
      </TactCollapse>
    </div>
  </div>
</template>
