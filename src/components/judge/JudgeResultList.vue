<script setup>
import { useI18n } from 'vue-i18n'
import { serializeValue } from '@/runner/serializeValue'

const { t } = useI18n()

defineProps({
  summary: { type: Object, default: null },
  results: { type: Array, default: () => [] },
  hintFor: { type: Function, required: true },
})

// 是否有期望值/实际值需要展示
function hasExpected(result) {
  return result.kind === 'assertion' && 'expected' in result
}
</script>

<template>
  <div class="results">
    <!-- 汇总 -->
    <div v-if="summary" class="results__summary">
      <span class="results__stat results__stat--pass">{{ t('judge.passed', summary.passed, { n: summary.passed }) }}</span>
      <span class="results__stat results__stat--fail">{{ t('judge.failed', summary.failed, { n: summary.failed }) }}</span>
      <span v-if="summary.skipped" class="results__stat results__stat--skip">
        {{ t('judge.skipped', summary.skipped, { n: summary.skipped }) }}
      </span>
    </div>

    <div v-if="results.length === 0 && !summary" class="results__empty">
      {{ t('judge.empty') }}
    </div>

    <!-- 每条结果 -->
    <div
      v-for="(result, i) in results"
      :key="i"
      class="result"
      :class="`result--${result.status}`"
    >
      <div class="result__head">
        <span class="result__icon">
          {{ result.status === 'pass' ? '✓' : result.status === 'fail' ? '✗' : '-' }}
        </span>
        <span class="result__name">{{ result.name }}</span>
      </div>

      <div v-if="result.status === 'fail'" class="result__detail">
        <!-- 期望值 vs 实际值（断言失败时） -->
        <div v-if="hasExpected(result)" class="result__diff">
          <div class="result__diff-row">
            <span class="result__diff-label result__diff-label--expected">{{ t('judge.expected') }}</span>
            <code class="result__diff-value">{{ serializeValue(result.expected) }}</code>
          </div>
          <div class="result__diff-row">
            <span class="result__diff-label result__diff-label--received">{{ t('judge.received') }}</span>
            <code class="result__diff-value">{{ serializeValue(result.received) }}</code>
          </div>
        </div>

        <p class="result__message">{{ result.message }}</p>
        <p v-if="hintFor(result)" class="result__hint">{{ t(hintFor(result)) }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.results {
  padding: 0.75rem;
}

.results__summary {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.75rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--color-border);
}

.results__stat {
  font-weight: 600;
}

.results__stat--pass {
  color: #2e7d32;
}

.results__stat--fail {
  color: #d9534f;
}

.results__stat--skip {
  color: var(--color-text-secondary);
}

.results__empty {
  color: var(--color-text-secondary);
}

.result {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--color-border);
}

.result:last-child {
  border-bottom: none;
}

.result__head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.result__icon {
  width: 1.25rem;
  text-align: center;
  font-weight: 600;
}

.result--pass .result__icon {
  color: #2e7d32;
}

.result--fail .result__icon {
  color: #d9534f;
}

.result--skip .result__icon {
  color: var(--color-text-secondary);
}

.result__name {
  font-family: ui-monospace, 'Cascadia Code', 'SF Mono', Consolas, monospace;
  font-size: 0.9rem;
}

.result__detail {
  margin-left: 1.75rem;
  margin-top: 0.25rem;
}

.result__diff {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
  padding: 0.5rem 0.6rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background-color: var(--color-bg);
}

.result__diff-row {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.result__diff-label {
  flex-shrink: 0;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
}

.result__diff-label--expected {
  background-color: rgba(46, 125, 50, 0.12);
  color: #2e7d32;
}

.result__diff-label--received {
  background-color: rgba(217, 83, 79, 0.12);
  color: #d9534f;
}

.result__diff-value {
  font-family: ui-monospace, 'Cascadia Code', 'SF Mono', Consolas, monospace;
  font-size: 0.85rem;
  word-break: break-word;
  white-space: pre-wrap;
}

.result__message {
  font-family: ui-monospace, 'Cascadia Code', 'SF Mono', Consolas, monospace;
  font-size: 0.85rem;
  color: #d9534f;
  margin: 0 0 0.25rem;
  word-break: break-word;
}

.result__hint {
  color: var(--color-text-secondary);
  font-size: 0.85rem;
  margin: 0;
}
</style>
