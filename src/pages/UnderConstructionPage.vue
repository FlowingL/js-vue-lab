<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  hint: {
    type: String,
    default: '',
  },
})

// 有自定义 hint 就用，否则用语言包默认文案
const hintText = computed(() => props.hint || t('underConstruction.hint'))
</script>

<template>
  <div class="container">
    <h1>{{ title }}</h1>
    <p class="under-construction">{{ hintText }}</p>
  </div>
</template>

<style scoped>
.under-construction {
  color: var(--color-text-secondary);
}
</style>
