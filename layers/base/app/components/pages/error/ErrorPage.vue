<script setup lang="ts">
import { TactButton, TactStatusPage } from "tact-ui"
import { resolveLayoutNameForPath } from "@app/utils/layout"
import { ROUTE_PATH } from "@base/types"

type PageLayoutKey = Exclude<Parameters<typeof setPageLayout>[0], false | undefined>

const props = defineProps<{
  error: {
    statusCode: number
    statusMessage?: string
    message?: string
    url?: string
  }
  isDocsContext: boolean
  docsFallbackPath: string
}>()

const { t } = useI18n()
const localePath = useLocalePath()

const isNotFound = computed(() => props.error.statusCode === 404)

const statusLabel = computed(
  () => props.error.statusMessage || (isNotFound.value ? "Not Found" : "Error")
)

const title = computed(() =>
  isNotFound.value ? t("pages.error.notFoundTitle") : t("pages.error.genericTitle")
)

const description = computed(() =>
  isNotFound.value ? t("pages.error.notFoundDescription") : t("pages.error.genericDescription")
)

const homePath = computed(() => localePath(ROUTE_PATH.HOME))

const leaveErrorPage = async (path: string) => {
  const nuxtApp = useNuxtApp()
  setPageLayout(resolveLayoutNameForPath(path) as PageLayoutKey)
  nuxtApp.payload.error = undefined
  await clearError({ redirect: path })
}

const handleGoHome = () => {
  void leaveErrorPage(homePath.value)
}

const handleGoDocs = () => {
  void leaveErrorPage(props.docsFallbackPath)
}
</script>

<template>
  <TactStatusPage
    :code="String(props.error.statusCode)"
    :status-label="statusLabel"
    :title="title"
    :subtitle="description"
    :path="props.error.url"
    :tone="isNotFound ? 'primary' : 'danger'"
  >
    <template #actions>
      <TactButton
        v-if="props.isDocsContext"
        size="lg"
        color="primary"
        variant="solid"
        @click="handleGoDocs"
      >
        <Icon
          name="i-lucide-book-open"
          class="size-4"
        />
        {{ t("pages.error.backDocs") }}
      </TactButton>
      <TactButton
        size="lg"
        :color="props.isDocsContext ? 'neutral' : 'primary'"
        :variant="props.isDocsContext ? 'outline' : 'solid'"
        @click="handleGoHome"
      >
        <Icon
          name="i-lucide-home"
          class="size-4"
        />
        {{ t("pages.error.backHome") }}
      </TactButton>
    </template>
  </TactStatusPage>
</template>
