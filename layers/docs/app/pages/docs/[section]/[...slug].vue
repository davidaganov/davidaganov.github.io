<script setup lang="ts">
import { usePocket } from "@app/composables/usePocket"
import { TactBreadcrumb } from "tact-ui"
import { useDocsRoute } from "@docs/composables/docs/useDocsRoute"
import { useDocsSeo } from "@docs/composables/docs/useDocsSeo"
import { useContentPageHighlightAck } from "@docs/composables/nav/useContentPageHighlightAck"
import AppArticleNavigation from "@docs/components/app/AppArticleNavigation.vue"
import AppArticleTranslationWarning from "@docs/components/app/AppArticleTranslationWarning.vue"
import AppIndexPage from "@docs/components/app/AppIndexPage.vue"
import AppRightSidebar from "@docs/components/app/rightsidebar/AppRightSidebar.vue"
import BaseViewCounter from "@docs/components/base/BaseViewCounter.vue"

definePageMeta({
  key: (route) => route.fullPath
})

const {
  section,
  docsPath,
  parentCollectionItem,
  collectionItem,
  page,
  isPagePending,
  getCollectionPathPrefix
} = await useDocsRoute()

const { breadcrumbs, pageType } = useDocsSeo({
  section,
  collectionItem,
  parentCollectionItem,
  page
})

const pageMeta = computed(() => {
  const meta = (page.value as { meta?: Record<string, unknown> } | null | undefined)?.meta
  return {
    publishedAt: typeof meta?.publishedAt === "string" ? meta.publishedAt : undefined,
    updatedAt: typeof meta?.updatedAt === "string" ? meta.updatedAt : undefined
  }
})

useContentPageHighlightAck(pageMeta)

const { openDeck, claimBonus, isSupported } = usePocket()
const articleEndSentinel = ref<HTMLElement | null>(null)
const showArticleInvite = ref(false)
let articleObserver: IntersectionObserver | null = null

onMounted(() => {
  if (
    !isSupported.value ||
    !page.value ||
    !articleEndSentinel.value ||
    typeof IntersectionObserver === "undefined"
  )
    return
  articleObserver = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      articleObserver?.disconnect()
      if (!isSupported.value) return
      claimBonus("article_end")
      if (Math.random() < 0.05) showArticleInvite.value = true
    },
    { threshold: 0.2 }
  )
  articleObserver.observe(articleEndSentinel.value)
})

onBeforeUnmount(() => {
  articleObserver?.disconnect()
})
</script>

<template>
  <div
    v-if="isPagePending"
    class="text-muted flex min-h-[40vh] items-center justify-center text-sm"
  >
    {{ $t("global.status.loading") }}
  </div>

  <div v-else-if="collectionItem || page">
    <div class="mb-6 flex items-center justify-between gap-4">
      <TactBreadcrumb
        v-if="breadcrumbs.length"
        :items="breadcrumbs"
      />
      <BaseViewCounter v-if="!collectionItem" />
    </div>

    <AppIndexPage
      v-if="collectionItem"
      :title-key="collectionItem.titleKey"
      :subtitle-key="collectionItem.subtitleKey"
      :empty-key="collectionItem.emptyKey"
      :path-prefix="getCollectionPathPrefix(collectionItem.source)"
      :show-source-tabs="collectionItem.showSourceTabs ?? false"
    />
    <AppRightSidebar
      v-if="collectionItem"
      main
      :type="pageType"
    />

    <template v-else-if="page">
      <AppArticleTranslationWarning :page="page" />
      <div class="docs-markdown-scope">
        <ContentRenderer :value="page" />
      </div>
      <div
        ref="articleEndSentinel"
        class="h-px w-full"
        aria-hidden="true"
      />
      <div
        v-if="isSupported && showArticleInvite"
        class="my-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-500/25 bg-purple-500/5 px-4 py-3 text-sm"
      >
        <span class="text-gray-700 dark:text-gray-300">
          {{ $t("pocket.articleInvite") }}
        </span>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg bg-purple-500/15 px-3 py-1.5 text-xs font-semibold text-purple-700 transition-colors hover:bg-purple-500/25 dark:text-purple-200"
          @click="openDeck"
        >
          {{ $t("pocket.play") }}
        </button>
      </div>
      <AppRightSidebar
        :page="page"
        :type="pageType"
      />
    </template>

    <AppArticleNavigation
      :docs-path="docsPath"
      :is-collection="!!collectionItem"
    />
  </div>
</template>
