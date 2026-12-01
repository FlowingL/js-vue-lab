<script setup>
import { useI18n } from 'vue-i18n'
import TheHeader from '@/components/TheHeader.vue'

const { t } = useI18n()
</script>

<template>
  <TheHeader />
  <main>
    <RouterView />
  </main>
  <footer class="footer">
    <p>{{ t('footer.tagline') }}</p>
  </footer>
</template>

<style scoped>
.footer {
  border-top: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font-size: 0.85rem;
  text-align: center;
  padding: 1.5rem 1.25rem;
}

.footer p {
  margin: 0;
}
</style>
