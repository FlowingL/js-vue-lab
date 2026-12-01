<script setup>
import { useI18n } from 'vue-i18n'
import { buildMdnUrl } from '@/runner/errorMatcher'

const { t } = useI18n()

defineProps({
  errors: { type: Array, required: true },
})

// 取错误描述：优先用匹配到的 errorId 对应语言包 key，否则用兜底 key
function descKey(err) {
  if (err.errorId) return `errors.${err.errorId}.description`
  if (err.fallbackKey) return err.fallbackKey
  return 'errorPanel.runtimeFallback'
}
</script>

<template>
  <div class="error-panel">
    <div v-if="errors.length === 0" class="error-panel__empty">{{ t('errorPanel.empty') }}</div>
    <div v-for="(err, i) in errors" :key="i" class="error-card">
      <div class="error-card__head">
        <span class="error-card__type">{{ err.name }}</span>
        <span v-if="err.line" class="error-card__line">{{ t('errorPanel.line', { line: err.line }) }}</span>
      </div>
      <p class="error-card__message">{{ err.message }}</p>
      <p class="error-card__desc">{{ t(descKey(err)) }}</p>
      <a
        v-if="err.mdnSlug"
        class="error-card__link"
        :href="buildMdnUrl(err.mdnSlug)"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ t('errorPanel.viewMdn') }}
        <span v-if="err.errorId && t(`errors.${err.errorId}.mdnNote`)">（{{ t(`errors.${err.errorId}.mdnNote`) }}）</span>
        →
      </a>
    </div>
  </div>
</template>

<style scoped>
.error-panel {
  padding: 0.75rem;
}

.error-panel__empty {
  color: var(--color-text-secondary);
}

.error-card {
  background-color: var(--color-card);
  border: 1px solid var(--color-border);
  border-left: 3px solid #d9534f;
  border-radius: var(--radius-control);
  padding: 0.75rem 1rem;
  margin-bottom: 0.75rem;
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

.error-card__line {
  color: var(--color-text-secondary);
  font-size: 0.85rem;
}

.error-card__message {
  font-family: ui-monospace, 'Cascadia Code', 'SF Mono', Consolas, monospace;
  font-size: 13px;
  margin: 0 0 0.5rem;
  word-break: break-word;
}

.error-card__desc {
  color: var(--color-text);
  margin: 0 0 0.5rem;
}

.error-card__link {
  font-size: 0.9rem;
}
</style>
