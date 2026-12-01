<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  value: { type: Number, default: 0 }, // 0..1
  label: { type: String, default: '' },
})

const percent = computed(() => Math.round(Math.min(Math.max(props.value, 0), 1) * 100))
</script>

<template>
  <div
    class="progress"
    role="progressbar"
    :aria-valuenow="percent"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-label="label || t('home.progressTitle')"
  >
    <div class="progress__track">
      <div class="progress__fill" :style="{ width: percent + '%' }"></div>
    </div>
    <span v-if="label" class="progress__label">{{ label }}</span>
  </div>
</template>

<style scoped>
.progress {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.progress__track {
  flex: 1;
  height: 8px;
  background-color: var(--color-border);
  border-radius: var(--radius-control);
  overflow: hidden;
}

.progress__fill {
  height: 100%;
  background-color: var(--color-accent);
  border-radius: var(--radius-control);
  transition: width 0.3s ease;
}

.progress__label {
  color: var(--color-text-secondary);
  font-size: 0.85rem;
  white-space: nowrap;
}
</style>
