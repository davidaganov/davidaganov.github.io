<script setup lang="ts">
import { TactCard } from "tact-ui"
import { spotlightCardVariants } from "@ui/utils/spotlightCardVariants"
import type { StyleValue } from "vue"

interface LocalizedLink {
  url: string
  icon: string
  customStyle?: StyleValue
  localizedName: string | undefined
  localizedDescription: string | undefined
  isCta: boolean
  onClick?: () => void
}

export type { LocalizedLink }

const props = defineProps<{
  link: LocalizedLink
}>()

const variant = computed(() => (props.link.isCta ? "linkCta" : "link"))

const handleClick = () => {
  props.link.onClick?.()
}
</script>

<template>
  <component
    class="group block w-full cursor-pointer overflow-hidden rounded-xl border border-black/10 text-left transition-transform duration-300 hover:-translate-y-[3px] dark:border-white/15"
    :is="props.link.onClick ? 'button' : 'a'"
    :type="props.link.onClick ? 'button' : undefined"
    :href="props.link.onClick ? undefined : props.link.url"
    :target="props.link.onClick ? undefined : '_blank'"
    :rel="props.link.onClick ? undefined : 'noopener noreferrer'"
    @click="handleClick"
  >
    <TactCard
      :padding="false"
      variant="flat"
      spotlight
      :class="[
        spotlightCardVariants[variant].surface,
        props.link.isCta &&
          '[--ui-spotlight-glow:color-mix(in_srgb,var(--ui-primary)_22%,transparent)]'
      ]"
      class="relative"
    >
      <div class="relative flex items-center gap-3">
        <div
          class="flex size-10 shrink-0 items-center justify-center rounded-lg border border-black/10 bg-black/5 transition-[background-color,border-color] duration-300 group-hover:border-black/15 group-hover:bg-black/8 dark:border-white/10 dark:bg-black/30 dark:group-hover:border-white/15 dark:group-hover:bg-black/40"
        >
          <Icon
            v-if="props.link.icon?.startsWith('i-')"
            class="size-5 text-gray-600 dark:text-gray-200"
            :name="props.link.icon"
            :style="props.link.customStyle"
          />
        </div>

        <div class="min-w-0 flex-1">
          <div class="truncate text-sm font-medium text-gray-900 dark:text-white">
            {{ props.link.localizedName }}
          </div>
          <div class="truncate text-xs text-gray-500 dark:text-gray-400">
            {{ props.link.localizedDescription || props.link.url }}
          </div>
        </div>

        <Icon
          name="i-lucide-arrow-up-right"
          class="group-hover:text-primary-600 size-4 shrink-0 text-gray-400 transition-colors dark:group-hover:text-white"
        />
      </div>
    </TactCard>
  </component>
</template>
