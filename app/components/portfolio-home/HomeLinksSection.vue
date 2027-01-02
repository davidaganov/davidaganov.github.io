<script setup lang="ts">
import { usePocket } from "@app/composables/usePocket"
import { Icon } from "#components"
import { TactTabStrip } from "tact-ui"
import { useMediaQuery } from "@vueuse/core"
import { useLinksGistClient } from "@api/composables/useLinksGistClient"
import { useDocsSectionEntry } from "@docs/composables/docs/useDocsSectionEntry"
import HomeLinkCard from "@app/components/portfolio-home/HomeLinkCard.vue"
import type { LocalizedLink } from "@app/components/portfolio-home/HomeLinkCard.vue"
import HomeLinkCardSkeleton from "@app/components/portfolio-home/HomeLinkCardSkeleton.vue"
import HomeLinksEmpty from "@app/components/portfolio-home/HomeLinksEmpty.vue"
import type { Link } from "@api/types"
import { VIEW_MODE } from "@base/types"

const REMOTE_LINKS_COUNT = 5

const { t, locale } = useI18n()
const { localizedPath: aboutEntryPath } = useDocsSectionEntry("about")
const { openDeck, isSupported } = usePocket()
const isMobile = useMediaQuery("(max-width: 767px)", { ssrWidth: 768 })
const { links, error, pending } = useLinksGistClient()

const mode = ref<VIEW_MODE>(VIEW_MODE.PROFESSIONAL)
const showDeckButton = ref(false)

const viewModeItems = computed(() => [
  {
    value: VIEW_MODE.PROFESSIONAL,
    icon: () => h(Icon, { name: "i-lucide-briefcase", class: "size-4" }),
    label: "",
    ariaLabel: t("pages.home.viewMode.professional")
  },
  {
    value: VIEW_MODE.PERSONAL,
    icon: () => h(Icon, { name: "i-lucide-user", class: "size-4" }),
    label: "",
    ariaLabel: t("pages.home.viewMode.personal")
  }
])

const activeLinks = computed(() =>
  mode.value === VIEW_MODE.PROFESSIONAL ? links.value.professional : links.value.personal
)

const getLocalizedText = (value?: { ru: string; en: string }): string | undefined => {
  if (!value) return undefined
  return value[locale.value as keyof typeof value] || value.en
}

const toLocalizedLink = (link: Link): LocalizedLink => ({
  url: link.url,
  icon: link.icon,
  customStyle: link.customStyle,
  localizedName: getLocalizedText(link.name),
  localizedDescription: getLocalizedText(link.description),
  isCta: false
})

const remoteLinkCards = computed((): LocalizedLink[] => activeLinks.value.map(toLocalizedLink))

const docsCtaLink = computed((): LocalizedLink => ({
  url: aboutEntryPath.value,
  localizedName: t("layout.navigation.sections.docs"),
  localizedDescription: t("pages.home.ctaDesc"),
  icon: "i-lucide-book-open",
  isCta: true,
  customStyle: { color: "#b87eef" }
}))

const deckSecretLink = computed((): LocalizedLink => ({
  url: "",
  localizedName: t("pocket.title"),
  localizedDescription: t("pocket.personalCard"),
  icon: "i-lucide-spade",
  isCta: true,
  customStyle: { color: "#b87eef" },
  onClick: openDeck
}))

const cardEnter = (idx: number) => ({
  opacity: 1,
  transition: {
    delay: idx * (isMobile.value ? 40 : 60),
    duration: 300,
    ease: "easeOut"
  }
})

watch(mode, (next) => {
  showDeckButton.value = isSupported.value && next === VIEW_MODE.PERSONAL && Math.random() < 0.3
})

watch(isSupported, (supported) => {
  if (!supported) showDeckButton.value = false
})
</script>

<template>
  <section
    class="relative w-full pt-20 pb-10"
    id="links-section"
  >
    <div class="mx-auto max-w-[1052px] px-3.5">
      <div class="mb-8 flex items-end justify-between gap-6">
        <div class="flex w-full items-center justify-between gap-4 sm:justify-start sm:text-3xl">
          <h2 class="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
            {{ $t("layout.navigation.menu.contacts") }}
          </h2>

          <TactTabStrip
            v-model="mode"
            variant="segmented"
            rounded="full"
            size="md"
            :options="viewModeItems"
            :aria-label="$t('pages.home.viewMode.label')"
            :ui="{
              root: 'gap-1.5 bg-black/5 backdrop-blur-md dark:bg-white/5 [--ui-control-h-md:2.625rem] [--ui-control-inset-md:0.25rem]',
              tab: 'aspect-square justify-center px-0 text-gray-500 dark:text-gray-400 aria-selected:text-primary-600 dark:aria-selected:text-white',
              indicator: 'border-0 bg-black/10 shadow-none dark:bg-white/10'
            }"
          />
        </div>
      </div>

      <Transition
        mode="out-in"
        name="tabs-fade"
      >
        <HomeLinksEmpty
          v-if="error"
          key="error"
        />

        <div
          v-else
          class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          key="links-grid"
        >
          <template v-if="pending">
            <HomeLinkCardSkeleton
              v-for="slotIdx in REMOTE_LINKS_COUNT"
              :key="`skeleton-${slotIdx}`"
            />
          </template>

          <template v-else>
            <HomeLinkCard
              v-for="(link, idx) in remoteLinkCards"
              v-motion
              :link="link"
              :initial="{ opacity: 0 }"
              :enter="cardEnter(idx)"
              :key="`${mode}-remote-${idx}`"
            />
          </template>

          <HomeLinkCard
            v-motion
            key="docs-cta"
            :link="docsCtaLink"
            :initial="{ opacity: 0 }"
            :enter="cardEnter(REMOTE_LINKS_COUNT)"
          />

          <HomeLinkCard
            v-if="showDeckButton"
            v-motion
            key="deck-secret"
            class="lg:col-start-2"
            :link="deckSecretLink"
            :initial="{ opacity: 0 }"
            :enter="cardEnter(REMOTE_LINKS_COUNT + 1)"
          />
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.tabs-fade-leave-active {
  transition: opacity 0.2s ease-in;
}

.tabs-fade-leave-to {
  opacity: 0;
}
</style>
