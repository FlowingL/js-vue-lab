<script setup>
import { ref, computed } from 'vue'
import ChapterItem from './ChapterItem.vue'
import { useProgress } from '@/composables/useProgress'
import { useLocalizedRoadmap } from '@/composables/useLocalizedRoadmap'

const props = defineProps({
  module: { type: Object, required: true },
  defaultOpen: { type: Boolean, default: false },
})

const { moduleProgress, moduleCompletedCount } = useProgress()
const { moduleTitle, sourceLabel } = useLocalizedRoadmap()

const open = ref(props.defaultOpen)

// 来源标签（按当前语言）
const source = computed(() => sourceLabel(props.module.source))
const title = computed(() => moduleTitle(props.module))
</script>

<template>
  <section class="module">
    <button
      type="button"
      class="module__head"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="module__toggle">{{ open ? '▾' : '▸' }}</span>
      <span class="module__title">{{ title }}</span>
      <span class="module__source">{{ source }}</span>
      <span class="module__progress">
        {{ moduleCompletedCount(module.id) }}/{{ module.chapters.length }}
      </span>
    </button>

    <div v-if="open" class="module__body">
      <div class="module__progressbar">
        <div class="module__progressbar-fill" :style="{ width: moduleProgress(module.id) * 100 + '%' }"></div>
      </div>
      <ChapterItem
        v-for="chapter in module.chapters"
        :key="chapter.id"
        :chapter="chapter"
        :source="module.source"
      />
    </div>
  </section>
</template>

<style scoped>
.module {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  margin-bottom: 0.75rem;
  overflow: hidden;
  background-color: var(--color-card);
}

.module__head {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  color: var(--color-text);
}

.module__head:hover {
  background-color: var(--color-bg);
}

.module__toggle {
  color: var(--color-text-secondary);
  width: 1rem;
}

.module__title {
  font-family: var(--font-heading);
  font-size: 1.1rem;
  font-weight: 600;
}

.module__source {
  color: var(--color-text-secondary);
  font-size: 0.8rem;
  margin-left: auto;
}

.module__progress {
  color: var(--color-accent);
  font-size: 0.85rem;
  font-weight: 500;
}

.module__body {
  border-top: 1px solid var(--color-border);
}

.module__progressbar {
  height: 3px;
  background-color: var(--color-border);
}

.module__progressbar-fill {
  height: 100%;
  background-color: var(--color-accent);
  transition: width 0.3s ease;
}
</style>
