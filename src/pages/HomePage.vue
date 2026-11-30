<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import ProgressBar from '@/components/ProgressBar.vue'
import { useProgress } from '@/composables/useProgress'

const router = useRouter()
const { overallProgress, completedCount, totalCount, nextChapter } = useProgress()

// 首页三个入口卡片
const entries = [
  {
    title: '学习路线',
    text: '按顺序排列的 JavaScript 和 Vue 3 章节，一步步打下基础。',
    to: '/roadmap',
  },
  {
    title: 'JS 练习场',
    text: '在浏览器里写代码、运行、看输出和报错，出错有中文说明。',
    to: '/js-playground',
  },
  {
    title: '练习题',
    text: '用开源题库巩固所学，做完可以在本地标记进度。',
    to: '/exercises',
  },
]

// 继续学习的章节
const next = computed(() => nextChapter())

function continueLearning() {
  if (next.value) {
    router.push({ path: '/roadmap', query: { focus: next.value.id } })
  }
}
</script>

<template>
  <div class="home">
    <section class="hero container">
      <h1>系统学习 JavaScript 与 Vue 3</h1>
      <p class="hero__lead">
        一个面向中文初学者的前端学习网站。如果你学过 HTML/CSS，但 JavaScript
        还不熟，就从这里开始，按自己的节奏，边学边练。
      </p>
    </section>

    <section class="progress-panel container">
      <div class="progress-panel__head">
        <h2>学习进度</h2>
        <span class="progress-panel__count">{{ completedCount }} / {{ totalCount }} 章</span>
      </div>
      <ProgressBar :value="overallProgress" />
      <button
        type="button"
        class="progress-panel__continue"
        :disabled="!next"
        @click="continueLearning"
      >
        {{ next ? '继续学习 →' : '全部完成 🎉' }}
      </button>
    </section>

    <section class="entries container">
      <RouterLink v-for="entry in entries" :key="entry.title" :to="entry.to" class="card">
        <h2>{{ entry.title }}</h2>
        <p>{{ entry.text }}</p>
        <span class="card__more">进入 →</span>
      </RouterLink>
    </section>
  </div>
</template>

<style scoped>
.hero {
  padding-top: 3rem;
  padding-bottom: 1.5rem;
}

.hero h1 {
  font-size: 2rem;
}

.hero__lead {
  color: var(--color-text-secondary);
  font-size: 1.1rem;
}

.progress-panel {
  padding-top: 0;
  padding-bottom: 2rem;
}

.progress-panel__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.progress-panel__head h2 {
  margin: 0;
  font-size: 1.2rem;
}

.progress-panel__count {
  color: var(--color-text-secondary);
  font-size: 0.9rem;
}

.progress-panel__continue {
  margin-top: 1rem;
  background-color: var(--color-accent);
  border: none;
  border-radius: var(--radius-control);
  padding: 0.5rem 1.25rem;
  cursor: pointer;
  color: #fff;
  font-size: 0.95rem;
}

.progress-panel__continue:hover {
  background-color: var(--color-accent-hover);
}

.progress-panel__continue:disabled {
  opacity: 0.6;
  cursor: default;
}

.entries {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
  padding-bottom: 3rem;
}

.card {
  display: block;
  background-color: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-soft);
  padding: 1.25rem;
  color: var(--color-text);
  text-decoration: none;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.card:hover {
  text-decoration: none;
  border-color: var(--color-accent);
  transform: translateY(-2px);
}

.card h2 {
  margin-bottom: 0.4rem;
}

.card p {
  color: var(--color-text-secondary);
  margin-bottom: 0.75rem;
}

.card__more {
  color: var(--color-accent);
  font-weight: 500;
}
</style>
