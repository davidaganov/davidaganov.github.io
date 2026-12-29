<script setup lang="ts">
import { TactButton, TactInput } from "tact-ui"
import { getRssReaderSubscribeUrl } from "@app/utils/rss"
import type { RssFeedUrls } from "@app/types"

const props = defineProps<{
  feedUrls: RssFeedUrls
}>()

const { t } = useI18n()

const copied = ref(false)

const primaryFeedUrl = computed(() => props.feedUrls.rss)

const copyFeedUrl = async () => {
  if (!import.meta.client) return

  try {
    await navigator.clipboard.writeText(primaryFeedUrl.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    copied.value = false
  }
}

const readerLinks = computed(() => [
  {
    id: "feedly",
    label: t("pages.feed.readers.feedly"),
    href: getRssReaderSubscribeUrl("feedly", primaryFeedUrl.value)
  },
  {
    id: "inoreader",
    label: t("pages.feed.readers.inoreader"),
    href: getRssReaderSubscribeUrl("inoreader", primaryFeedUrl.value)
  }
])
</script>

<template>
  <section
    class="rounded-2xl border border-black/10 bg-white/25 p-5 shadow-sm backdrop-blur-xl sm:p-6 dark:border-white/8 dark:bg-white/4"
  >
    <p class="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
      {{ $t("pages.feed.whatIsRss") }}
    </p>

    <div class="mt-5 space-y-2">
      <label
        class="text-[10px] font-bold tracking-[0.2em] text-gray-500 uppercase dark:text-gray-400"
        for="feed-url-input"
      >
        {{ $t("pages.feed.feedUrlLabel") }}
      </label>
      <div
        class="flex flex-col gap-2 [--feed-control-height:2.75rem] [--ui-button-height-md:var(--feed-control-height)] [--ui-input-height-md:var(--feed-control-height)] sm:flex-row sm:items-center"
      >
        <TactInput
          id="feed-url-input"
          type="url"
          readonly
          class="min-w-0 flex-1"
          :ui="{
            field: 'rounded-lg border-black/10 bg-white/60 dark:border-white/10 dark:bg-black/30',
            input: 'font-mono text-xs text-gray-800 sm:text-sm dark:text-gray-100'
          }"
          :model-value="primaryFeedUrl"
        />
        <div class="flex shrink-0 flex-wrap items-center gap-2">
          <TactButton
            color="primary"
            variant="solid"
            @click="copyFeedUrl"
          >
            <Icon
              name="i-lucide-copy"
              class="size-4"
            />
            {{ copied ? $t("global.actions.copied") : $t("pages.feed.copy") }}
          </TactButton>
          <TactButton
            color="neutral"
            variant="outline"
            target="_blank"
            rel="noopener noreferrer"
            :href="primaryFeedUrl"
          >
            <Icon
              name="i-lucide-rss"
              class="size-4"
            />
            {{ $t("pages.feed.openXml") }}
          </TactButton>
        </div>
      </div>
    </div>

    <div class="mt-5">
      <p class="text-[10px] font-bold tracking-[0.2em] text-gray-500 uppercase dark:text-gray-400">
        {{ $t("pages.feed.addToReader") }}
      </p>
      <div class="mt-2 flex flex-wrap gap-2">
        <TactButton
          v-for="reader in readerLinks"
          color="neutral"
          variant="soft"
          size="sm"
          target="_blank"
          rel="noopener noreferrer"
          :key="reader.id"
          :href="reader.href"
        >
          {{ reader.label }}
        </TactButton>
      </div>
    </div>
  </section>
</template>
