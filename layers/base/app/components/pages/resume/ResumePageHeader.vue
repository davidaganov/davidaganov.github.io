<script setup lang="ts">
import { TactButton } from "tact-ui"
import { useExperience } from "@base/composables/useExperience"
import { useResumeData } from "@base/composables/useResumeData"
import { useResumePdf } from "@base/composables/useResumePdf"

const { frontendYears, backendYears } = useExperience()
const { content, employmentFormat, employmentType, contacts } = useResumeData()
const { isGenerating, downloadPdf } = useResumePdf()

const contactLinks = computed(() => [
  { label: "GitHub", href: contacts.github, icon: "i-simple-icons-github" },
  { label: "Email", href: `mailto:${contacts.email}`, icon: "i-lucide-mail" },
  { label: "Habr", href: contacts.habr, icon: "i-simple-icons-habr" },
  { label: "NPM", href: contacts.npm, icon: "i-simple-icons-npm" }
])
</script>

<template>
  <header class="space-y-6 border-b border-black/10 pb-8 dark:border-white/10">
    <div class="space-y-3">
      <h1 class="text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl dark:text-white">
        {{ $t("global.name") }}
      </h1>
      <p class="text-lg text-gray-600 dark:text-gray-300">
        {{ content.role }}
      </p>
    </div>

    <dl class="grid max-w-96 gap-3 text-sm sm:grid-cols-2">
      <div>
        <dt class="text-gray-500 dark:text-gray-400">
          {{ $t("pages.resume.employmentFormat") }}
        </dt>
        <dd class="font-medium text-gray-900 dark:text-gray-100">{{ employmentFormat }}</dd>
      </div>
      <div>
        <dt class="text-gray-500 dark:text-gray-400">{{ $t("pages.resume.employmentType") }}</dt>
        <dd class="font-medium text-gray-900 dark:text-gray-100">{{ employmentType }}</dd>
      </div>
      <div>
        <dt class="text-gray-500 dark:text-gray-400">
          {{ $t("pages.resume.experienceFrontend") }}
        </dt>
        <dd class="font-medium text-gray-900 dark:text-gray-100">
          {{ $t("pages.resume.years", { count: frontendYears }) }}
        </dd>
      </div>
      <div>
        <dt class="text-gray-500 dark:text-gray-400">
          {{ $t("pages.resume.experienceBackend") }}
        </dt>
        <dd class="font-medium text-gray-900 dark:text-gray-100">
          {{ $t("pages.resume.years", { count: backendYears }) }}
        </dd>
      </div>
    </dl>

    <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <TactButton
        size="lg"
        color="primary"
        variant="solid"
        target="_blank"
        rel="noopener noreferrer"
        :href="contacts.telegramUrl"
      >
        <Icon
          name="i-simple-icons-telegram"
          class="size-4"
        />
        {{ contacts.telegram }}
      </TactButton>
      <TactButton
        size="lg"
        color="neutral"
        variant="outline"
        :loading="isGenerating"
        :disabled="isGenerating"
        @click="downloadPdf"
      >
        <Icon
          name="i-lucide-download"
          class="size-4"
        />
        {{ isGenerating ? $t("pages.resume.generatingPdf") : $t("global.actions.download") }}
      </TactButton>
    </div>

    <nav
      class="flex flex-wrap gap-x-4 gap-y-2 text-sm"
      aria-label="Contacts"
    >
      <a
        v-for="link in contactLinks"
        class="inline-flex items-center gap-1.5 font-medium text-gray-600 transition-colors hover:text-gray-950 dark:text-gray-400 dark:hover:text-white"
        target="_blank"
        rel="noopener noreferrer"
        :key="link.label"
        :href="link.href"
      >
        <Icon
          aria-hidden="true"
          class="size-3.5"
          :name="link.icon"
        />
        {{ link.label }}
      </a>
    </nav>
  </header>
</template>
