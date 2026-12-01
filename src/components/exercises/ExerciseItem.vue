<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useExerciseProgress } from '@/composables/useExerciseProgress'
import { isJudgeable } from '@/composables/useJudge'

const props = defineProps({
  exercise: { type: Object, required: true },
})

const router = useRouter()
const { isDone, toggle } = useExerciseProgress()

// 是否可站内判题（JS 题且在白名单）
const canJudge = computed(() => props.exercise.type === 'js' && isJudgeable(props.exercise.slug))

// Vue 难度中文映射
const VUE_DIFFICULTY_CN = {
  warm: '热身',
  easy: '简单',
  medium: '中等',
  hard: '困难',
}

// 难度显示文本
function difficultyText() {
  const d = props.exercise.difficulty
  if (d == null) return null
  if (props.exercise.type === 'vue') {
    return VUE_DIFFICULTY_CN[d] || d
  }
  return `难度 ${d}`
}

// 题目显示名：Vue 用中文 title，JS 用英文 name
function displayTitle() {
  if (props.exercise.type === 'vue') {
    return props.exercise.title
  }
  return props.exercise.name
}

// 站内做题
function openJudge() {
  router.push(`/judge/${props.exercise.slug}`)
}
</script>

<template>
  <div class="exercise" :class="{ 'exercise--done': isDone(exercise.id) }">
    <div class="exercise__main">
      <span class="exercise__title">{{ displayTitle() }}</span>
      <span v-if="difficultyText()" class="exercise__difficulty">{{ difficultyText() }}</span>
    </div>
    <div class="exercise__actions">
      <button v-if="canJudge" type="button" class="exercise__judge" @click="openJudge">
        站内做题
      </button>
      <a
        class="exercise__link"
        :href="exercise.url"
        target="_blank"
        rel="noopener noreferrer"
      >
        去做题 →
      </a>
      <button
        type="button"
        class="exercise__done"
        :class="{ 'is-done': isDone(exercise.id) }"
        @click="toggle(exercise.id)"
      >
        {{ isDone(exercise.id) ? '已完成' : '标记完成' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.exercise {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.5rem 1rem;
  border-bottom: 1px solid var(--color-border);
}

.exercise:last-child {
  border-bottom: none;
}

.exercise--done {
  background-color: var(--color-accent-soft);
}

.exercise__main {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
  flex: 1;
}

.exercise__title {
  font-weight: 500;
}

.exercise__difficulty {
  color: var(--color-text-secondary);
  font-size: 0.8rem;
  background-color: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  padding: 0.1rem 0.5rem;
  white-space: nowrap;
}

.exercise__actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-shrink: 0;
}

.exercise__judge {
  background: var(--color-accent-soft);
  border: 1px solid var(--color-accent);
  border-radius: var(--radius-control);
  padding: 0.3rem 0.7rem;
  cursor: pointer;
  font-size: 0.85rem;
  color: var(--color-accent);
  font-weight: 500;
}

.exercise__judge:hover {
  background-color: var(--color-accent);
  color: #fff;
}

.exercise__link {
  font-size: 0.9rem;
}

.exercise__done {
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  padding: 0.3rem 0.7rem;
  cursor: pointer;
  font-size: 0.85rem;
  color: var(--color-text);
}

.exercise__done:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.exercise__done.is-done {
  background-color: var(--color-accent);
  border-color: var(--color-accent);
  color: #fff;
}

@media (max-width: 640px) {
  .exercise {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
