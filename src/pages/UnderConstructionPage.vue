<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
  hint: {
    type: String,
    default: '这个页面正在建设中，敬请期待。',
  },
})
</script>

<template>
  <div class="container">
    <h1>{{ title }}</h1>
    <p class="under-construction">{{ hint }}</p>
  </div>
</template>

<style scoped>
.under-construction {
  color: var(--color-text-secondary);
}
</style>
