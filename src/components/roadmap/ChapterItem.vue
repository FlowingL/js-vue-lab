<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useProgress } from '@/composables/useProgress'
import { useLocalizedRoadmap } from '@/composables/useLocalizedRoadmap'
import { setStarter } from '@/composables/useStarterCode'
import { exercisesForChapter } from '@/composables/useExerciseProgress'

const props = defineProps({
  chapter: { type: Object, required: true },
  // 该章节所属模块的来源（用于决定跳 JS 还是 Vue 练习场）
  source: { type: String, required: true },
})

const router = useRouter()
const { t } = useI18n()
const { isDone, toggle } = useProgress()
const { chapterTitle, chapterSummary, chapterUrl } = useLocalizedRoadmap()

// 本地化的标题、简介、教程 URL
const title = computed(() => chapterTitle(props.chapter))
const summary = computed(() => chapterSummary(props.chapter))
const url = computed(() => chapterUrl(props.chapter, props.source))

// 该章节关联的练习题
const chapterExercises = computed(() => exercisesForChapter(props.chapter.id))

// 打开教程（新标签页）
function openTutorial() {
  window.open(url.value, '_blank', 'noopener,noreferrer')
}

// 在练习场试一试
function tryIt() {
  if (props.source === 'javascript-info') {
    // JS 章节：带入起始代码到 JS 练习场
    setStarter({
      chapterId: props.chapter.id,
      title: title.value,
      code: props.chapter.starterCode || '',
      playground: 'js',
    })
    router.push('/js-playground')
  } else {
    // Vue 章节：带入起始代码到 Vue 练习场（没有 starterCode 时打开默认计数器）
    setStarter({
      chapterId: props.chapter.id,
      title: title.value,
      code: props.chapter.starterCode || '',
      playground: 'vue',
    })
    router.push('/vue-playground')
  }
}

// 是否显示「试一试」按钮
// JS 章节：有 starterCode 才显示；Vue 章节：始终显示
function showTryIt() {
  if (props.source === 'javascript-info') {
    return !!props.chapter.starterCode
  }
  return true
}
</script>

<template>
  <div class="chapter" :class="{ 'chapter--done': isDone(chapter.id) }" :id="chapter.id">
    <div class="chapter__row">
      <div class="chapter__main">
        <span class="chapter__check" aria-hidden="true">{{ isDone(chapter.id) ? '✓' : '' }}</span>
        <div class="chapter__info">
          <span class="chapter__title">{{ title }}</span>
          <span class="chapter__summary">{{ summary }}</span>
        </div>
      </div>

      <div class="chapter__actions">
        <button type="button" class="chapter__btn" @click="openTutorial">{{ t('chapter.openTutorial') }}</button>
        <button v-if="showTryIt()" type="button" class="chapter__btn" @click="tryIt">
          {{ t('chapter.tryIt') }}
        </button>
        <button
          type="button"
          class="chapter__btn chapter__btn--done"
          :class="{ 'is-done': isDone(chapter.id) }"
          @click="toggle(chapter.id)"
        >
          {{ isDone(chapter.id) ? t('chapter.done') : t('chapter.markDone') }}
        </button>
      </div>
    </div>

    <!-- 相关练习题 -->
    <div v-if="chapterExercises.length" class="chapter__exercises">
      <span class="chapter__exercises-label">{{ t('chapter.related') }}</span>
      <a
        v-for="ex in chapterExercises"
        :key="ex.id"
        class="chapter__exercise-link"
        :href="ex.url"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ ex.type === 'vue' ? ex.title : ex.name }}
      </a>
    </div>
  </div>
</template>

<style scoped>
.chapter {
  padding: 0.6rem 1rem;
  border-bottom: 1px solid var(--color-border);
}

.chapter:last-child {
  border-bottom: none;
}

.chapter--done {
  background-color: var(--color-accent-soft);
}

.chapter__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.chapter__main {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  flex: 1;
  min-width: 0;
}

.chapter__check {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border);
  border-radius: 50%;
  color: var(--color-accent);
  font-size: 0.8rem;
  margin-top: 0.2rem;
}

.chapter__info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.chapter__title {
  font-weight: 500;
}

.chapter__summary {
  color: var(--color-text-secondary);
  font-size: 0.85rem;
}

.chapter__actions {
  display: flex;
  gap: 0.4rem;
  flex-shrink: 0;
  flex-wrap: wrap;
}

.chapter__btn {
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  padding: 0.3rem 0.7rem;
  cursor: pointer;
  font-size: 0.85rem;
  color: var(--color-text);
}

.chapter__btn:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.chapter__btn--done.is-done {
  background-color: var(--color-accent);
  border-color: var(--color-accent);
  color: #fff;
}

/* 相关练习题子列表 */
.chapter__exercises {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-top: 0.5rem;
  padding-left: 1.85rem;
}

.chapter__exercises-label {
  color: var(--color-text-secondary);
  font-size: 0.85rem;
}

.chapter__exercise-link {
  font-size: 0.85rem;
}

@media (max-width: 640px) {
  .chapter__row {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
