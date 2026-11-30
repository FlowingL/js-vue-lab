<script setup>
import TheHeader from '@/components/TheHeader.vue'
</script>

<template>
  <TheHeader />
  <main>
    <RouterView />
  </main>
  <footer class="footer">
    <p>js-vue-lab · 一个面向中文初学者的 JavaScript 与 Vue 3 学习站</p>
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
