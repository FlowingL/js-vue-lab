<script setup>
import { useI18n } from 'vue-i18n'
import { getErrorRefCompiler, getErrorRefRuntime } from '@/composables/useVuePlayground'

const { t } = useI18n()

defineProps({
  errors: { type: Array, default: () => [] },
})

// 提取错误的展示信息，防御 string / Error / 缺 code / 缺 loc 的情况
function errorInfo(err) {
  if (typeof err === 'string') {
    return { message: err, line: null, column: null, code: null }
  }
  const line = err?.loc?.start?.line
  const column = err?.loc?.start?.column
  const code = err?.code
  return {
    message: err?.message || String(err),
    line: typeof line === 'number' ? line : null,
    column: typeof column === 'number' ? column : null,
    code: code !== undefined && code !== null ? code : null,
  }
}
</script>

<template>
  <div class="vue-error-panel">
    <div v-if="errors.length === 0" class="vue-error-panel__empty">{{ t('errorPanel.noCompileError') }}</div>

    <div v-for="(err, i) in errors" :key="i" class="error-card">
      <div class="error-card__head">
        <span class="error-card__type">{{ t('errorPanel.compileError') }}</span>
        <span v-if="errorInfo(err).line !== null" class="error-card__loc">
          {{ t('errorPanel.line', { line: errorInfo(err).line }) }}
          <template v-if="errorInfo(err).column !== null">
            {{ t('errorPanel.column', { column: errorInfo(err).column + 1 }) }}</template
          >
        </span>
      </div>
      <p class="error-card__message">{{ errorInfo(err).message }}</p>
      <div class="error-card__foot">
        <span v-if="errorInfo(err).code !== null" class="error-card__code">
          {{ t('errorPanel.errorCode', { code: errorInfo(err).code }) }}
        </span>
        <a
          class="error-card__link"
          :href="getErrorRefCompiler()"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ t('errorPanel.viewRef') }}
        </a>
      </div>
    </div>

    <div class="vue-error-panel__runtime-link">
      <a :href="getErrorRefRuntime()" target="_blank" rel="noopener noreferrer">
        {{ t('errorPanel.viewRuntimeRef') }}
      </a>
    </div>
  </div>
</template>

<style scoped>
.vue-error-panel {
  padding: 0.75rem;
  overflow: auto;
}

.vue-error-panel__empty {
  color: var(--color-text-secondary);
}

.error-card {
  background-color: var(--color-card);
  border: 1px solid var(--color-border);
  border-left: 3px solid #d9534f;
  border-radius: var(--radius-control);
  padding: 0.6rem 0.9rem;
  margin-bottom: 0.6rem;
}

.error-card__head {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.25rem;
}

.error-card__type {
  font-weight: 600;
  color: #d9534f;
}

.error-card__loc {
  color: var(--color-text-secondary);
  font-size: 0.85rem;
}

.error-card__message {
  font-family: ui-monospace, 'Cascadia Code', 'SF Mono', Consolas, monospace;
  font-size: 13px;
  margin: 0 0 0.4rem;
  word-break: break-word;
}

.error-card__foot {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.error-card__code {
  color: var(--color-text-secondary);
  font-size: 0.85rem;
}

.error-card__link {
  font-size: 0.85rem;
}

.vue-error-panel__runtime-link {
  padding-top: 0.5rem;
  border-top: 1px solid var(--color-border);
  font-size: 0.85rem;
}
</style>
