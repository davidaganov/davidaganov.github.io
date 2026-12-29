<script setup lang="ts">
import { TactButton } from "tact-ui"
import { useProjectStats } from "@api/composables/useProjectStats"
import AppRightSidebarCard from "@docs/components/app/rightsidebar/AppRightSidebarCard.vue"
import UiBadge from "@ui/components/UiBadge.vue"

const props = defineProps<{
  page: unknown
}>()

const pageRef = toRef(() => props.page)

const { stats, loading, formatDownloads } = useProjectStats(pageRef)

const meta = computed(() => {
  const p = (props.page || {}) as { meta?: Record<string, unknown> }
  const m = (p.meta || {}) as Record<string, unknown>

  return {
    npmUrl: String(m.npmUrl || ""),
    githubUrl: String(m.githubUrl || "")
  }
})

const hasLinks = computed(() => Boolean(meta.value.npmUrl || meta.value.githubUrl))

const shouldRender = computed(
  () => hasLinks.value || Boolean(stats.value.github?.languages?.length)
)

const githubStars = computed(() => {
  return stats.value.github?.stars !== undefined
    ? {
        text: stats.value.github.stars,
        icon: "i-heroicons-star-20-solid",
        color: "#a78bfa"
      }
    : undefined
})
</script>

<template>
  <AppRightSidebarCard v-if="shouldRender">
    <div class="grid grid-cols-12 gap-2">
      <UiBadge
        v-if="meta.githubUrl"
        block
        icon="i-lucide-github"
        trailing-icon="i-lucide-arrow-up-right"
        external
        class="col-span-7"
        :label="$t('layout.navigation.social.github')"
        :href="meta.githubUrl"
        :tag="githubStars"
      />

      <UiBadge
        v-if="meta.npmUrl"
        block
        icon="i-simple-icons-npm"
        trailing-icon="i-lucide-arrow-up-right"
        external
        class="col-span-5"
        :label="$t('layout.navigation.social.npm')"
        :href="meta.npmUrl"
      />
    </div>

    <div class="mt-2 grid grid-cols-12 gap-2">
      <UiBadge
        v-if="stats.npm?.version || stats.github?.version"
        class="col-span-4"
        icon="i-lucide-arrow-down-z-a"
        :value="`v${stats.npm?.version || stats.github?.version}`"
        :loading="loading"
      />
      <UiBadge
        v-if="stats.npm?.downloads"
        :class="stats.npm?.version || stats.github?.version ? 'col-span-8' : 'col-span-12'"
        icon="i-lucide-download"
        :label="$t('pages.projects.metrics.downloads') + `:`"
        :value="formatDownloads(stats.npm.downloads)"
        :loading="loading"
      />
    </div>

    <div v-if="stats.github?.languages?.length">
      <hr class="my-2 border-black/15 dark:border-white/10" />

      <div class="flex flex-wrap gap-2">
        <UiBadge
          v-for="lang in stats.github.languages"
          :label="lang.name"
          :value="`${lang.percentage}%`"
          :color="lang.color"
          :loading="loading"
          :key="lang.name"
        />
      </div>
    </div>

    <TactButton
      v-if="meta.githubUrl"
      class="mt-2 w-full"
      target="_blank"
      rel="noopener noreferrer"
      color="primary"
      variant="soft"
      :href="meta.githubUrl"
    >
      <Icon
        name="i-heroicons-star-20-solid"
        class="size-4 shrink-0"
      />
      {{ $t("pages.projects.metrics.star") }}
    </TactButton>
  </AppRightSidebarCard>
</template>
