<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import ProgressBar from '@/components/ProgressBar.vue'
import { useProgress } from '@/composables/useProgress'

const router = useRouter()
const { t } = useI18n()
const { overallProgress, completedCount, totalCount, nextChapter } = useProgress()

// 首页三个入口卡片
const entries = [
  {
    titleKey: 'home.cardRoadmapTitle',
    textKey: 'home.cardRoadmapText',
    to: '/roadmap',
  },
  {
    titleKey: 'home.cardJsPlaygroundTitle',
    textKey: 'home.cardJsPlaygroundText',
    to: '/js-playground',
  },
  {
    titleKey: 'home.cardExercisesTitle',
    textKey: 'home.cardExercisesText',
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
      <h1>{{ t('home.heroTitle') }}</h1>
      <p class="hero__lead">{{ t('home.heroLead') }}</p>
    </section>

    <section class="progress-panel container">
      <div class="progress-panel__head">
        <h2>{{ t('home.progressTitle') }}</h2>
        <span class="progress-panel__count">
          {{ t('home.progressCount', totalCount, { completed: completedCount, total: totalCount }) }}
        </span>
      </div>
      <ProgressBar :value="overallProgress" />
      <button
        type="button"
        class="progress-panel__continue"
        :disabled="!next"
        @click="continueLearning"
      >
        {{ next ? t('home.continue') : t('home.allDone') }}
      </button>
    </section>

    <section class="entries container">
      <RouterLink v-for="entry in entries" :key="entry.to" :to="entry.to" class="card">
        <h2>{{ t(entry.titleKey) }}</h2>
        <p>{{ t(entry.textKey) }}</p>
        <span class="card__more">{{ t('home.enter') }}</span>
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
