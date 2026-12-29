<script setup lang="ts">
import { TactTabStrip, type TabStripOption } from "tact-ui"
import { usePortfolioTheme } from "@app/composables/usePortfolioTheme"

const props = withDefaults(
  defineProps<{
    blur?: boolean
  }>(),
  {
    blur: false
  }
)

const { t } = useI18n()
const { mode, setTheme } = usePortfolioTheme()

const preference = computed({
  get: () => mode.value,
  set: (val: string) => {
    if (val === "system" || val === "light" || val === "dark") {
      setTheme(val)
    }
  }
})

const iconByTheme: Record<string, string> = {
  system: "i-lucide-monitor",
  light: "i-lucide-sun",
  dark: "i-lucide-moon"
}

const themeOptions = computed<TabStripOption[]>(() => [
  {
    value: "system",
    ariaLabel: t("components.themeToggle.system"),
    title: t("components.themeToggle.system")
  },
  {
    value: "light",
    ariaLabel: t("components.themeToggle.light"),
    title: t("components.themeToggle.light")
  },
  {
    value: "dark",
    ariaLabel: t("components.themeToggle.dark"),
    title: t("components.themeToggle.dark")
  }
])
</script>

<template>
  <TactTabStrip
    v-model="preference"
    variant="outlined"
    size="md"
    :options="themeOptions"
    :aria-label="$t('components.themeToggle.aria')"
    :ui="{
      root: props.blur ? 'backdrop-blur-sm' : undefined
    }"
  >
    <template #icon="{ option, active }">
      <Icon
        :name="iconByTheme[option.value] || 'i-lucide-monitor'"
        class="size-4 shrink-0"
        :class="active ? 'text-primary-500 dark:text-primary-400' : 'text-fg-500'"
      />
    </template>
  </TactTabStrip>
</template>
