<script setup lang="ts">
import { TactCodeBlock } from "tact-ui/code"

const sources = import.meta.glob("../../content/tools/**/*.{ts,vue}", {
  query: "?raw",
  import: "default",
  eager: true
}) as Record<string, string>

const props = withDefaults(
  defineProps<{
    file: string
    lang?: string
  }>(),
  {
    lang: "vue"
  }
)

const normalizeSourcePath = (file: string): string =>
  file
    .replace(/\\/g, "/")
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .replace(/^\.\/?/, "")
    .replace(/^tools\//, "")

const resolveSource = (file: string): string => {
  if (!file) return ""
  const normalized = normalizeSourcePath(file)

  const directCandidates = [
    `../../content/tools/${normalized}`,
    `../../content/tools/${normalized.replace(/^content\//, "")}`
  ]

  for (const candidate of directCandidates) {
    const direct = sources[candidate]
    if (direct) return direct
  }

  const bySuffix = Object.entries(sources).find(([key]) => {
    const normalizedKey = normalizeSourcePath(key.replace(/^\.\.\/\.\.\/content\/tools\//, ""))
    return normalizedKey === normalized || normalizedKey.endsWith(`/${normalized}`)
  })

  return bySuffix?.[1] ?? ""
}

const source = computed(() => resolveSource(props.file).trimEnd())

const fileName = computed(() => {
  const normalized = props.file?.replace(/\\/g, "/") ?? ""
  return normalized.split("/").filter(Boolean).at(-1) ?? "source-code.txt"
})
</script>

<template>
  <TactCodeBlock
    v-if="source"
    class="my-5"
    show-line-numbers
    collapsible
    collapsed-height="192px"
    :code="source"
    :lang="props.lang"
    :filename="fileName"
  />
</template>
