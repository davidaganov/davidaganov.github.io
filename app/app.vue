<script setup lang="ts">
import PocketHost from "@app/components/card-table/PocketHost.client.vue"
import { useSiteI18nHead } from "@app/composables/useSiteI18nHead"
import { absoluteUrl } from "@app/utils/seo"
import { GITHUB_LINK, HABR_LINK, SOCIAL_LINKS } from "@base/constants"
import AppSkipLink from "@base/components/app/AppSkipLink.vue"
import { ROUTE_PATH } from "@base/types"
import { usePortfolioTheme } from "@app/composables/usePortfolioTheme"
import { portfolioPalette } from "@app/config/tact-theme"

const { isDark } = usePortfolioTheme()

useHead({
  htmlAttrs: {
    class: () => (isDark.value ? "dark" : "light"),
    style: [
      `--portfolio-bg-dark:${portfolioPalette.backgroundDark}`,
      `--portfolio-bg-light:${portfolioPalette.backgroundLight}`,
      `--portfolio-surface:${portfolioPalette.surface}`,
      `--portfolio-surface-secondary:${portfolioPalette.surfaceSecondary}`,
      `--portfolio-primary-400:${portfolioPalette.primary400}`,
      `--portfolio-primary-500:${portfolioPalette.primary500}`,
      `--portfolio-primary-600:${portfolioPalette.primary600}`
    ].join(";")
  }
})

const { t } = useI18n()
const { siteUrl, canonicalUrl, i18nHeadLinks, htmlLang } = useSiteI18nHead()

useSchemaOrg([
  defineWebSite({
    "@id": () => `${siteUrl.value}/#website`,
    name: "Aganov.dev",
    url: () => absoluteUrl(siteUrl.value, ROUTE_PATH.HOME)
  }),
  definePerson({
    "@id": () => `${siteUrl.value}/#person`,
    name: () => t("global.name"),
    url: () => absoluteUrl(siteUrl.value, ROUTE_PATH.HOME),
    jobTitle: "Frontend Developer",
    email: "mailto:davidaganov21@gmail.com",
    knowsAbout: ["Vue", "Nuxt", "TypeScript", "Tailwind CSS", "Frontend Architecture"],
    sameAs: [
      GITHUB_LINK,
      HABR_LINK,
      "https://www.npmjs.com/~davidaganov",
      ...SOCIAL_LINKS.map((link) => link.href).filter((href) => href.startsWith("https://"))
    ]
  })
])

useHead({
  titleTemplate: (title?: string) => {
    if (!title) return t("global.name")
    return `${title} — ${t("global.name")}`
  },
  link: i18nHeadLinks,
  htmlAttrs: {
    lang: () => htmlLang.value
  }
})

useSeoMeta({
  ogSiteName: "Aganov.dev",
  ogType: "website",
  ogUrl: () => canonicalUrl.value,
  ogImage: () => `${siteUrl.value}/favicons/android-chrome-512x512.png`,
  ogImageWidth: 512,
  ogImageHeight: 512
})
</script>

<template>
  <div>
    <AppSkipLink />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <PocketHost :key="$i18n.locale" />
  </div>
</template>
