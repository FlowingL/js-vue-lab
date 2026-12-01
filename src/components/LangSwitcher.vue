<script setup>
import { useLocale } from '@/i18n/useLocale'

const { locale, setLocale } = useLocale()

// 选项显示母语名
const options = [
  { value: 'zh', label: '中文' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
]
</script>

<template>
  <select
    class="lang-switcher"
    :value="locale"
    aria-label="切换语言 / Language / Idioma"
    @change="setLocale($event.target.value)"
  >
    <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
  </select>
</template>

<style scoped>
.lang-switcher {
  margin-left: 0.25rem;
  border: 1px solid var(--color-border);
  background-color: var(--color-card);
  color: var(--color-text);
  border-radius: var(--radius-control);
  padding: 0.35rem 0.4rem;
  cursor: pointer;
  font-size: 0.9rem;
  font-family: inherit;
}

.lang-switcher:hover {
  border-color: var(--color-accent);
}

.lang-switcher:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 1px;
}
</style>
