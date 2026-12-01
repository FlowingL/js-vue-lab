<script setup>
import { ref } from 'vue'
import ExerciseItem from './ExerciseItem.vue'
import { useExerciseProgress } from '@/composables/useExerciseProgress'

const props = defineProps({
  title: { type: String, required: true },
  exercises: { type: Array, required: true },
  defaultOpen: { type: Boolean, default: false },
})

const { isDone } = useExerciseProgress()
const open = ref(props.defaultOpen)

const doneCount = () => props.exercises.filter((e) => isDone(e.id)).length
</script>

<template>
  <section class="group">
    <button
      type="button"
      class="group__head"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="group__toggle">{{ open ? '▾' : '▸' }}</span>
      <span class="group__title">{{ title }}</span>
      <span class="group__count">{{ doneCount() }}/{{ exercises.length }}</span>
    </button>

    <div v-if="open" class="group__body">
      <ExerciseItem v-for="ex in exercises" :key="ex.id" :exercise="ex" />
    </div>
  </section>
</template>

<style scoped>
.group {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  margin-bottom: 0.75rem;
  overflow: hidden;
  background-color: var(--color-card);
}

.group__head {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1rem;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  color: var(--color-text);
}

.group__head:hover {
  background-color: var(--color-bg);
}

.group__toggle {
  color: var(--color-text-secondary);
  width: 1rem;
}

.group__title {
  font-weight: 600;
  flex: 1;
}

.group__count {
  color: var(--color-accent);
  font-size: 0.85rem;
  font-weight: 500;
}

.group__body {
  border-top: 1px solid var(--color-border);
}
</style>
