<script setup lang="ts">
import { parseDate } from "@internationalized/date"
import { TactButton, TactDatePicker, TactInput, TactSelect, TactTabStrip } from "tact-ui"
import { useDateCalculator } from "./useDateCalculator"

const { t, locale } = useI18n()

const {
  startDate,
  endDate,
  baseDate,
  mode,
  amount,
  unit,
  direction,
  intlDf,
  calculatedDate,
  result,
  handleDateSelect,
  clearAll
} = useDateCalculator(locale)

const modeTabs = computed(() => [
  { value: "difference" as const, label: t("features.calculators.modes.difference") },
  { value: "calculate" as const, label: t("features.calculators.modes.calculate") }
])

const selectMode = (value: string) => {
  const tab = modeTabs.value.find((option) => option.value === value)
  if (tab) mode.value = tab.value
}

const unitItems = computed(() => [
  { label: t("features.calculators.units.days"), value: "days" as const },
  { label: t("features.calculators.units.weeks"), value: "weeks" as const },
  { label: t("features.calculators.units.months"), value: "months" as const },
  { label: t("features.calculators.units.years"), value: "years" as const }
])

const directionItems = computed(() => [
  { label: t("features.calculators.directions.forward"), value: "forward" as const },
  { label: t("features.calculators.directions.backward"), value: "backward" as const }
])
</script>

<template>
  <div
    class="rounded-xl border border-black/5 bg-black/2 p-4 backdrop-blur-sm sm:p-5 dark:border-white/5 dark:bg-white/2"
  >
    <div class="flex flex-col gap-4">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <TactTabStrip
          :model-value="mode"
          variant="segmented"
          rounded="sm"
          size="sm"
          :options="modeTabs"
          :ui="{ indicator: 'border-0 bg-primary-500', tab: 'aria-selected:text-gray-950' }"
          @update:model-value="selectMode"
        />
        <TactButton
          class="w-full sm:w-auto"
          variant="soft"
          @click="clearAll"
        >
          <Icon
            name="i-lucide-x"
            class="size-4"
          />
          {{ $t("global.actions.clearAll") }}
        </TactButton>
      </div>

      <div
        v-if="mode === 'difference'"
        class="grid gap-3 sm:grid-cols-2"
      >
        <TactDatePicker
          :label="$t('features.calculators.fields.startDate')"
          :locale="locale"
          :model-value="startDate?.toString() ?? ''"
          @update:model-value="
            (value) => handleDateSelect('startDate', value ? parseDate(value) : null)
          "
        />

        <TactDatePicker
          :label="$t('features.calculators.fields.endDate')"
          :locale="locale"
          :model-value="endDate?.toString() ?? ''"
          @update:model-value="
            (value) => handleDateSelect('endDate', value ? parseDate(value) : null)
          "
        />
      </div>

      <div
        v-else
        class="grid gap-3"
      >
        <TactDatePicker
          :label="$t('features.calculators.fields.baseDate')"
          :locale="locale"
          :model-value="baseDate?.toString() ?? ''"
          @update:model-value="(value) => (baseDate = value ? parseDate(value) : null)"
        />

        <div class="grid gap-3 sm:grid-cols-3">
          <div class="space-y-1.5">
            <label class="text-muted block text-xs">
              {{ $t("features.calculators.fields.amount") }}
            </label>
            <TactInput
              :model-value="amount"
              @update:model-value="amount = Number($event)"
              type="number"
              min="0"
              class="w-full"
            />
          </div>
          <div class="space-y-1.5">
            <label class="text-muted block text-xs">
              {{ $t("features.calculators.fields.unit") }}
            </label>
            <TactSelect
              :model-value="unit"
              @update:model-value="
                (value) => {
                  const option = unitItems.find((item) => item.value === value)
                  if (option) unit = option.value
                }
              "
              class="w-full"
              :options="unitItems"
            />
          </div>
          <div class="space-y-1.5">
            <label class="text-muted block text-xs">
              {{ $t("features.calculators.fields.direction") }}
            </label>
            <TactSelect
              :model-value="direction"
              @update:model-value="
                (value) => {
                  const option = directionItems.find((item) => item.value === value)
                  if (option) direction = option.value
                }
              "
              class="w-full"
              :options="directionItems"
            />
          </div>
        </div>
      </div>

      <div
        v-if="result"
        class="border-primary-500/20 bg-primary-50 dark:bg-primary-500/5 rounded-xl border p-4"
      >
        <div class="text-muted text-center text-xs">
          {{ $t("features.calculators.result.title") }}
        </div>

        <div
          v-if="calculatedDate && mode === 'calculate'"
          class="mt-2"
        >
          <div
            class="border-primary-500/10 bg-primary-100/50 dark:border-primary-500/30 dark:bg-primary-500/10 mx-auto w-fit rounded-lg border px-3 py-1.5"
          >
            <p class="text-primary-600 dark:text-primary text-center text-sm font-semibold">
              {{ intlDf.format(calculatedDate) }}
            </p>
          </div>
        </div>

        <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          <div
            v-for="(value, key) in result"
            class="rounded-lg bg-black/5 p-2.5 text-center dark:bg-white/3"
            :key="key"
          >
            <div class="text-muted text-xs">{{ $t(`features.calculators.result.${key}`) }}</div>
            <div class="text-lg font-semibold text-gray-900 dark:text-white">{{ value }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
