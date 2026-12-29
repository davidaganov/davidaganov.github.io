<script setup lang="ts">
import { TactCard } from "tact-ui"
import { spotlightCardVariants } from "@ui/utils/spotlightCardVariants"
import type { SpotlightCardVariant } from "@ui/utils/spotlightColors"

const props = withDefaults(
  defineProps<{
    variant?: SpotlightCardVariant
    to?: string
    href?: string
    class?: string
    contentClass?: string
    spotlight?: boolean
  }>(),
  {
    variant: "resume",
    spotlight: true
  }
)

defineOptions({ inheritAttrs: false })

const preset = computed(() => spotlightCardVariants[props.variant])

const NuxtLinkComponent = resolveComponent("NuxtLink")

const rootTag = computed(() => {
  if (props.to) return NuxtLinkComponent
  if (props.href !== undefined) return "a"
  return "div"
})

const isInteractive = computed(() => Boolean(props.to || props.href !== undefined))

const frameClass = computed(() => [
  isInteractive.value ? "cursor-pointer" : "cursor-default",
  preset.value.frame,
  props.class
])

const linkBindings = computed(() => {
  if (props.to) return { to: props.to }
  if (props.href !== undefined) return { href: props.href }
  return {}
})
</script>

<template>
  <component
    v-bind="{ ...$attrs, ...linkBindings }"
    class="ui-spotlight-card group block p-[2px] text-inherit no-underline"
    :is="rootTag"
    :class="frameClass"
    :data-spotlight="props.spotlight ? 'on' : 'off'"
    :data-variant="props.variant"
  >
    <TactCard
      variant="flat"
      :spotlight="props.spotlight"
      :padding="false"
      class="ui-spotlight-card__surface relative overflow-hidden"
      :class="preset.surface"
    >
      <div
        class="ui-spotlight-card__content relative z-1"
        :class="props.contentClass"
      >
        <slot />
      </div>
    </TactCard>
  </component>
</template>

<style scoped>
.ui-spotlight-card {
  --spot-ring: var(--ui-border-200);
  position: relative;
  overflow: hidden;
  background: var(--spot-ring);
  transition: transform 0.3s ease;
}

.ui-spotlight-card:hover {
  transform: translateY(-3px);
}

@media print {
  .ui-spotlight-card,
  .ui-spotlight-card:hover {
    padding: 0;
    background: transparent;
    transform: none;
  }

  .ui-spotlight-card__surface {
    border: 1px solid rgba(0, 0, 0, 0.12);
  }
}
</style>
