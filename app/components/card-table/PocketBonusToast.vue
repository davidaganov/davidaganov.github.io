<script setup lang="ts">
import { Icon } from "#components"
import type { DeckToast } from "@app/composables/usePocket"

const props = defineProps<{
  toast: DeckToast | null
  locale: string
}>()

const emit = defineEmits<{
  open: []
  dismiss: []
}>()

const handleOpen = () => {
  emit("open")
}

const handleDismiss = () => {
  emit("dismiss")
}
</script>

<template>
  <Transition name="deck-toast">
    <aside
      v-if="props.toast"
      class="bonus-toast"
      role="status"
      aria-live="polite"
    >
      <div class="bonus-toast-head">
        <strong>
          {{ props.toast.allDone ? $t("pocket.allFoundTitle") : $t("pocket.bonusFoundTitle") }}
        </strong>
        <span>{{ props.toast.count }} / {{ props.toast.total }}</span>
      </div>
      <p class="bonus-toast-body">
        <span class="bonus-kind">{{ $t(`pocket.kind.${props.toast.kind}`) }}</span>
        {{ props.locale === "ru" ? props.toast.labelRu : props.toast.labelEn }}
      </p>
      <p
        v-if="props.toast.allDone"
        class="bonus-toast-note"
      >
        {{ $t("pocket.allFoundNote") }}
      </p>
      <div class="bonus-toast-actions">
        <button
          type="button"
          class="bonus-open"
          @click="handleOpen"
        >
          {{ $t("pocket.openDeck") }}
        </button>
        <button
          type="button"
          class="bonus-dismiss"
          :aria-label="$t('pocket.close')"
          @click="handleDismiss"
        >
          <Icon
            name="i-lucide-x"
            class="size-4"
          />
        </button>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.bonus-toast {
  position: fixed;
  z-index: 42;
  right: clamp(16px, 4vw, 48px);
  bottom: 72px;
  width: min(300px, calc(100vw - 32px));
  padding: 14px 16px;
  display: grid;
  gap: 6px;
  font-size: 13px;
  color: #f4edff;
  border: 1px solid #b87eef55;
  background: rgb(12 18 33 / 0.94);
  backdrop-filter: blur(16px);
  box-shadow: 0 8px 30px #0004;
  border-radius: 18px;
}
.bonus-toast-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.bonus-toast-head span {
  font-size: 11px;
  color: #c9a6ff;
  font-variant-numeric: tabular-nums;
}
.bonus-toast-body {
  margin: 0;
  color: #e6e0f8;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.bonus-kind {
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 999px;
  background: #b87eef2a;
  color: #deb6ff;
}
.bonus-toast-note {
  margin: 0;
  font-size: 12px;
  color: #acb5cd;
}
.bonus-toast-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;
}
.bonus-open,
.bonus-dismiss {
  cursor: pointer;
}
.bonus-open {
  padding: 5px 12px;
  border-radius: 10px;
  border: none;
  background: var(--portfolio-primary-500, #b87eef);
  color: #150b21;
  font-size: 12px;
  font-weight: 600;
}
.bonus-dismiss {
  padding: 2px 8px;
  border-radius: 8px;
  border: 1px solid #ffffff20;
  background: transparent;
  color: inherit;
  font-size: 16px;
  line-height: 1.2;
}
.deck-toast-enter-active,
.deck-toast-leave-active {
  transition:
    opacity 0.24s ease,
    transform 0.24s ease;
}
.deck-toast-enter-from,
.deck-toast-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
html.light .bonus-toast {
  background: #fffffff2;
  color: #582987;
}
html.light .bonus-toast-body {
  color: #2c2040;
}
html.light .bonus-toast-note {
  color: #5b6179;
}
html.light .bonus-kind {
  background: #803ac31a;
  color: #6d28d9;
}
@media (prefers-reduced-motion: reduce) {
  .deck-toast-enter-active,
  .deck-toast-leave-active {
    transition: none;
  }
}
</style>
