<script setup lang="ts">
import { useBreakpoints } from "@vueuse/core"
import AppRightSidebarContent from "@docs/components/app/rightsidebar/AppRightSidebarContent.vue"
import { TactScrollBlock } from "tact-ui"
import { TYPE_PAGE } from "@docs/types"

const RIGHT_SIDEBAR_TARGET = "#app-right-sidebar-root"

const props = withDefaults(
  defineProps<{
    page?: unknown
    type?: TYPE_PAGE
    main?: boolean
  }>(),
  {
    page: undefined,
    type: undefined,
    main: false
  }
)

const route = useRoute()

const breakpoints = useBreakpoints({
  lg: 1024
})

const isLg = breakpoints.greater("lg")

const hasTarget = ref(false)

const syncTarget = () => {
  if (!import.meta.client) return
  hasTarget.value = Boolean(document.querySelector(RIGHT_SIDEBAR_TARGET))
}

const useTeleport = computed(() => isLg.value && hasTarget.value)

const refreshTarget = async () => {
  await nextTick()
  syncTarget()
  if (!hasTarget.value) {
    requestAnimationFrame(() => syncTarget())
  }
}

watch(() => route.path, refreshTarget, { flush: "post" })

watch(isLg, refreshTarget)

onMounted(() => {
  void refreshTarget()
})
</script>

<template>
  <ClientOnly>
    <Teleport
      v-if="useTeleport"
      defer
      :to="RIGHT_SIDEBAR_TARGET"
    >
      <aside class="sticky top-(--ui-header-height) overflow-x-hidden overflow-y-hidden pt-4">
        <TactScrollBlock
          height="calc(100vh - var(--ui-header-height))"
          :offset-x="14"
          class="overflow-x-hidden"
        >
          <div class="pb-8">
            <AppRightSidebarContent v-bind="props" />
          </div>
        </TactScrollBlock>
      </aside>
    </Teleport>

    <aside
      v-else-if="!isLg"
      class="mt-8 lg:hidden"
    >
      <AppRightSidebarContent
        v-bind="props"
        hide-toc
      />
    </aside>
  </ClientOnly>
</template>
