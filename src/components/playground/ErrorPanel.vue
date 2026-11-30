<script setup>
defineProps({
  errors: { type: Array, required: true },
})
</script>

<template>
  <div class="error-panel">
    <div v-if="errors.length === 0" class="error-panel__empty">没有错误。</div>
    <div v-for="(err, i) in errors" :key="i" class="error-card">
      <div class="error-card__head">
        <span class="error-card__type">{{ err.name }}</span>
        <span class="error-card__line" v-if="err.line">第 {{ err.line }} 行</span>
      </div>
      <p class="error-card__message">{{ err.message }}</p>
      <p v-if="err.description" class="error-card__desc">{{ err.description }}</p>
      <a
        v-if="err.mdnUrl"
        class="error-card__link"
        :href="err.mdnUrl"
        target="_blank"
        rel="noopener noreferrer"
      >
        查看 MDN 说明<span v-if="err.mdnNote">（{{ err.mdnNote }}）</span> →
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
