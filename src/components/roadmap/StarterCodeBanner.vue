<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineProps({
  title: { type: String, required: true },
})

const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <div class="banner" role="alert">
    <p class="banner__text">{{ t('banner.text', { title }) }}</p>
    <div class="banner__actions">
      <button type="button" class="banner__btn banner__btn--primary" @click="emit('confirm')">
        {{ t('banner.replace') }}
      </button>
      <button type="button" class="banner__btn" @click="emit('cancel')">{{ t('banner.cancel') }}</button>
    </div>
  </div>
</template>

<style scoped>
.banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 0.6rem 1rem;
  background-color: var(--color-accent-soft);
  border: 1px solid var(--color-accent);
  border-radius: var(--radius-control);
  margin-bottom: 0.75rem;
}

.banner__text {
  margin: 0;
  flex: 1;
}

.banner__actions {
  display: flex;
  gap: 0.5rem;
}

.banner__btn {
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  padding: 0.3rem 0.8rem;
  cursor: pointer;
  color: var(--color-text);
}

.banner__btn--primary {
  background-color: var(--color-accent);
  border-color: var(--color-accent);
  color: #fff;
}

.banner__btn--primary:hover {
  background-color: var(--color-accent-hover);
}
</style>
