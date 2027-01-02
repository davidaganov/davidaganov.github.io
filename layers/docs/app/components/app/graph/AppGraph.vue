<script setup lang="ts">
import { usePocket } from "@app/composables/usePocket"
import { useDocsForceGraph } from "@docs/composables/docs/useDocsForceGraph"
import AppGraphSettings from "@docs/components/app/graph/AppGraphSettings.vue"
import type { DocsGraphFile, DocsGraphNode } from "@docs/types"

const SECRET_DECK_NODE_ID = "__deck__"

const props = defineProps<{
  data: DocsGraphFile
}>()

const localePath = useLocalePath()
const router = useRouter()
const { openDeck, isSupported } = usePocket()

const containerRef = ref<HTMLDivElement | null>(null)
const attraction = ref(70)
const repulsion = ref(70)
const linkPull = ref(70)
const nodeGap = ref(25)
const labelFade = ref(100)
const nodeSize = ref(50)
const linkThickness = ref(50)

const graphData = computed<DocsGraphFile>(() => {
  if (!isSupported.value) return props.data
  const secretNode = {
    id: SECRET_DECK_NODE_ID,
    title: "Deck",
    fx: 340,
    fy: -210
  } as unknown as DocsGraphNode
  return {
    ...props.data,
    nodes: [...props.data.nodes, secretNode]
  }
})

useDocsForceGraph(
  containerRef,
  graphData,
  {
    attraction,
    repulsion,
    linkPull,
    nodeGap,
    labelFade,
    nodeSize,
    linkThickness
  },
  (node: DocsGraphNode) => {
    if (node.id === SECRET_DECK_NODE_ID) {
      openDeck()
      return
    }
    void router.push(localePath(node.id))
  }
)
</script>

<template>
  <div
    class="relative flex min-h-0 min-w-0 flex-col overflow-hidden max-lg:h-[calc(100dvh-var(--ui-header-height,7rem)-env(safe-area-inset-bottom,0))] max-lg:max-h-[calc(100dvh-var(--ui-header-height,7rem)-env(safe-area-inset-bottom,0))] max-lg:flex-none lg:h-[calc(100dvh-var(--ui-header-height,7rem))] lg:flex-1"
  >
    <div
      ref="containerRef"
      class="force-graph-root min-h-0 w-full flex-1 overflow-hidden"
    />

    <AppGraphSettings
      v-model:attraction="attraction"
      v-model:repulsion="repulsion"
      v-model:link-pull="linkPull"
      v-model:node-gap="nodeGap"
      v-model:label-fade="labelFade"
      v-model:node-size="nodeSize"
      v-model:link-thickness="linkThickness"
    />
  </div>
</template>

<style scoped>
.force-graph-root :deep(.force-graph-container) {
  width: 100%;
  height: 100%;
}
</style>
