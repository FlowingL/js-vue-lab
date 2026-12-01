<script setup>
import { computed } from 'vue'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

const props = defineProps({
  markdown: { type: String, default: '' },
  slug: { type: String, required: true },
  sourceUrl: { type: String, default: '' },
  licenseUrl: { type: String, default: '' },
})

// markdown → 消毒后的 HTML
const html = computed(() => {
  const raw = marked.parse(props.markdown || '')
  return DOMPurify.sanitize(raw)
})
</script>

<template>
  <div class="instruction">
    <div class="instruction__body" v-html="html"></div>
    <footer class="instruction__source">
      题目来自
      <a :href="sourceUrl" target="_blank" rel="noopener noreferrer">Exercism JavaScript</a>
      （
      <a :href="licenseUrl" target="_blank" rel="noopener noreferrer">MIT</a>
      ），运行时读取，不复制内容。
    </footer>
  </div>
</template>

<style scoped>
.instruction {
  padding: 1rem;
  overflow: auto;
}

.instruction__body {
  line-height: 1.7;
}

/* markdown 渲染的基础样式 */
.instruction__body :deep(h1),
.instruction__body :deep(h2),
.instruction__body :deep(h3) {
  font-family: var(--font-heading);
  margin: 1em 0 0.5em;
}

.instruction__body :deep(p) {
  margin: 0 0 0.8em;
}

.instruction__body :deep(code) {
  font-family: var(--font-code);
  font-size: 0.9em;
  background-color: var(--color-bg);
  padding: 0.1em 0.3em;
  border-radius: 4px;
}

.instruction__body :deep(pre) {
  background-color: var(--color-bg);
  padding: 0.75rem;
  border-radius: var(--radius-control);
  overflow: auto;
}

.instruction__body :deep(pre code) {
  background: none;
  padding: 0;
}

.instruction__body :deep(table) {
  border-collapse: collapse;
  margin: 0.5rem 0;
}

.instruction__body :deep(th),
.instruction__body :deep(td) {
  border: 1px solid var(--color-border);
  padding: 0.3rem 0.6rem;
}

.instruction__source {
  margin-top: 1rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font-size: 0.8rem;
}
</style>
