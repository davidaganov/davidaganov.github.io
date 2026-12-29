<script setup lang="ts">
import { TactSelect } from "tact-ui"
import { AVAILABLE_LOCALES } from "@base/constants"
import { LOCALE } from "@base/types"

const props = withDefaults(
  defineProps<{
    blur?: boolean
  }>(),
  {
    blur: false
  }
)

const { locale, setLocale } = useI18n()

const currentLocale = computed({
  get: () => locale.value as LOCALE,
  set: (value: string) => {
    const option = AVAILABLE_LOCALES.find((item) => item.value === value)
    if (option) void setLocale(option.value)
  }
})
</script>

<template>
  <TactSelect
    v-model="currentLocale"
    variant="outlined"
    size="md"
    class="w-auto min-w-21"
    min-width="5.25rem"
    :options="AVAILABLE_LOCALES"
    :aria-label="$t('layout.a11y.languageSelect')"
    :ui="{
      trigger: props.blur ? 'backdrop-blur-sm' : undefined,
      content:
        'dark:bg-[#0d1626]/90 bg-white/90 border ring-0 backdrop-blur-sm dark:border-white/20 border-black/10',
      option:
        'dark:text-white text-gray-700 dark:bg-black/20 bg-gray-50 my-0.5 first:mt-0 last:mb-0 dark:hover:bg-black/30 hover:bg-gray-100 cursor-pointer rounded-md'
    }"
  >
    <template #prepend>
      <Icon
        name="i-lucide-globe"
        class="text-primary-500 dark:text-primary-400 size-4 shrink-0"
      />
    </template>
  </TactSelect>
</template>
