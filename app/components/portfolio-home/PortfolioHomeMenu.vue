<script setup lang="ts">
import { TactButton, TactDrawer } from "tact-ui"
import { useSiteNav } from "@docs/composables/useSiteNav"
import { ROUTE_PATH } from "@base/types"
import UiLanguageSwitcher from "@ui/components/UiLanguageSwitcher.vue"
import UiThemeToggle from "@ui/components/UiThemeToggle.vue"
import HomeMenuCollection from "./HomeMenuCollection.vue"

const open = ref(false)
const localePath = useLocalePath()
const { t } = useI18n()
const { flatNavItems } = await useSiteNav()
const quickLinks = computed(() => [
  {
    to: ROUTE_PATH.FEED,
    icon: "i-lucide-rss",
    label: t("layout.footer.rss"),
    title: t("layout.rss.footerLink")
  },
  {
    to: ROUTE_PATH.RESUME,
    icon: "i-lucide-file-text",
    label: t("layout.footer.resume")
  },
  {
    to: ROUTE_PATH.DOCS_GRAPH,
    icon: "i-lucide-git-fork",
    label: t("docs.graph.headerTab"),
    title: t("docs.graph.headerAria")
  }
])
</script>

<template>
  <TactButton
    color="primary"
    variant="ghost"
    size="md"
    :icon="true"
    :aria-label="$t('layout.a11y.openMenu')"
    :aria-expanded="open"
    @click="open = true"
  >
    <Icon
      name="i-lucide-menu"
      class="size-5"
    />
  </TactButton>
  <TactDrawer
    v-model="open"
    full-screen
    size="sm"
    :title="$t('layout.navigation.aria.title')"
    :ui="{
      panel:
        'portfolio-menu max-md:w-full! max-md:border-0! dark:max-md:bg-background-deep! max-md:pt-[env(safe-area-inset-top)]',
      body: 'max-md:px-3',
      footer: 'max-md:mx-2 max-md:px-1'
    }"
  >
    <template #header-actions>
      <button
        type="button"
        class="text-fg -mr-2 flex size-9 items-center justify-center rounded-md sm:hidden"
        :aria-label="$t('layout.a11y.closeMenu')"
        @click="open = false"
      >
        <Icon
          name="i-lucide-x"
          class="size-5"
        />
      </button>
    </template>
    <nav
      class="flex flex-col gap-1"
      :aria-label="$t('layout.navigation.aria.title')"
    >
      <template
        v-for="(item, index) in flatNavItems"
        :key="index"
      >
        <HomeMenuCollection
          v-if="item.type === 'collection'"
          :item="item"
          @navigate="open = false"
        />
        <hr
          v-else-if="item.type === 'divider'"
          class="border-border-200 my-2"
        />
        <TactButton
          v-else
          variant="ghost"
          :to="item.to ? localePath(item.to) : undefined"
          :href="item.href"
          :target="item.target"
          class="text-fg max-md:focus:bg-primary-500/10 max-md:focus:text-primary-600 dark:max-md:focus:text-primary-400 justify-start font-medium max-md:text-slate-600 dark:max-md:text-slate-400"
          @click="open = false"
        >
          <Icon
            v-if="item.icon"
            :name="item.icon"
            class="size-4"
          />
          {{ item.translate === false ? item.label : $t(item.label || item.name || "") }}
        </TactButton>
      </template>
    </nav>
    <template #footer>
      <div class="flex flex-wrap items-center justify-between gap-2 max-md:gap-1">
        <div class="flex max-md:flex-1 max-md:justify-evenly">
          <TactButton
            v-for="link in quickLinks"
            :key="link.to"
            :to="localePath(link.to)"
            :aria-label="link.label"
            variant="ghost"
            icon
            class="text-fg-500 max-md:w-8!"
            @click="open = false"
          >
            <Icon
              :name="link.icon"
              class="size-5"
            />
          </TactButton>
        </div>
        <div class="menu-preferences flex items-center gap-2">
          <UiThemeToggle />
          <UiLanguageSwitcher />
        </div>
      </div>
    </template>
  </TactDrawer>
</template>

<style scoped>
@media (width < 40rem) {
  /* Full-screen TactDrawer adds a back arrow before the title. */
  :global(.portfolio-menu > div:first-child > div:first-child > button) {
    display: none;
  }
}

@media (width < 48rem) {
  .menu-preferences :deep([role="tablist"]) {
    gap: 0;
  }

  .menu-preferences :deep([role="tab"]) {
    padding-inline: 4px;
  }

  .menu-preferences :deep([role="combobox"]) {
    padding-inline: 6px;
    gap: 4px;
    font-size: 0.8125rem;
  }
}
</style>
