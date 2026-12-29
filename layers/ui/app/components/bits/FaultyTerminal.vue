<script setup lang="ts">
import { useDocumentVisibility, useElementSize, useElementVisibility } from "@vueuse/core"
import type { TerminalMessage } from "@ui/terminal/terminal.worker"

const emit = defineEmits<{ ready: []; failed: [] }>()
const canvas = useTemplateRef("canvas")
const visible = useElementVisibility(canvas)
const visibility = useDocumentVisibility()
const { width, height } = useElementSize(canvas)
const active = computed(() => visible.value && visibility.value === "visible")

let worker: Worker | undefined

const stop = () => {
  worker?.terminate()
  worker = undefined
}

const fail = () => {
  stop()
  emit("failed")
}

const send = (message: TerminalMessage, transfer: Transferable[] = []) => {
  worker?.postMessage(message, transfer)
}

const handleMouse = (event: MouseEvent) => {
  const element = canvas.value
  if (!active.value || !element) return
  const rect = element.getBoundingClientRect()
  send({
    type: "mouse",
    x: (event.clientX - rect.left) / rect.width,
    y: 1 - (event.clientY - rect.top) / rect.height
  })
}

watch([active, width, height], ([running, w, h]) => {
  if (!worker && running && w && h && canvas.value) {
    try {
      const surface = canvas.value.transferControlToOffscreen()
      worker = new Worker(new URL("../../terminal/terminal.worker.ts", import.meta.url), {
        type: "module"
      })
      worker.onerror = fail
      worker.onmessage = ({ data }) => {
        if (data === "ready") emit("ready")
        else fail()
      }
      send({ type: "init", canvas: surface }, [surface])
    } catch {
      fail()
      return
    }
  }
  send({ type: "viewport", active: running, width: w, height: h })
})

onBeforeUnmount(stop)
</script>

<template>
  <canvas
    ref="canvas"
    aria-hidden="true"
    class="block size-full"
    @mousemove="handleMouse"
  />
</template>
