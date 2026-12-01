<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import ProgressBar from '@/components/ProgressBar.vue'
import ExerciseGroup from '@/components/exercises/ExerciseGroup.vue'
import { useExerciseProgress } from '@/composables/useExerciseProgress'
import { useLocalizedRoadmap } from '@/composables/useLocalizedRoadmap'
import roadmap from '@/data/roadmap.json'
import exercisesJs from '@/data/exercises-js.json'
import exercisesVue from '@/data/exercises-vue.json'
import judgeExercises from '@/data/judge-exercises.json'

const router = useRouter()
const { t } = useI18n()
const { chapterTitle } = useLocalizedRoadmap()

const { totalCount, completedCount, overallProgress, exportJson, importJson } =
  useExerciseProgress()

// 章节 id → 章节对象（用于本地化标题）
const chapterById = new Map(
  roadmap.modules.flatMap((m) => m.chapters.map((c) => [c.id, c])),
)

// 可站内判题的题目（白名单），带完整信息
const judgeable = computed(() =>
  judgeExercises.exercises
    .map((j) => exercisesJs.exercises.find((e) => e.slug === j.slug))
    .filter(Boolean),
)

function openJudge(slug) {
  router.push(`/judge/${slug}`)
}

// 按主知识点（chapterIds[0]）分组，未归类的进「未归类」组
function groupByChapter(exercises) {
  const groups = new Map()
  for (const ex of exercises) {
    const key = ex.chapterIds[0] || '__uncategorized__'
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(ex)
  }
  return [...groups.entries()].map(([key, list]) => ({
    key,
    title:
      key === '__uncategorized__'
        ? t('exercises.uncategorized')
        : chapterById.has(key)
          ? chapterTitle(chapterById.get(key))
          : key,
    exercises: list,
  }))
}

const jsGroups = computed(() => groupByChapter(exercisesJs.exercises))
const vueGroups = computed(() => groupByChapter(exercisesVue.exercises))

// 导出进度
function handleExport() {
  const json = exportJson()
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const date = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `js-vue-lab-exercises-progress-${date}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// 导入进度
const importInput = ref(null)
const importState = ref(null)

function triggerImport() {
  importInput.value.click()
}

async function handleImportFile(event) {
  const file = event.target.files[0]
  if (!file) return
  try {
    const text = await file.text()
    const result = importJson(text)
    importState.value = { kind: 'ok', imported: result.imported, skipped: result.skipped }
  } catch (err) {
    importState.value = { kind: 'error', code: err.code || 'progress.invalidJson' }
  } finally {
    event.target.value = ''
  }
}
</script>

<template>
  <div class="container-wide">
    <header class="exercises__header">
      <h1>{{ t('exercises.title') }}</h1>
      <p class="exercises__desc">{{ t('exercises.desc') }}</p>

      <div class="exercises__progress">
        <ProgressBar
          :value="overallProgress"
          :label="t('exercises.doneExercises', totalCount, { completed: completedCount, total: totalCount })"
        />
      </div>

      <div class="exercises__io">
        <button type="button" class="btn" @click="handleExport">{{ t('exercises.export') }}</button>
        <button type="button" class="btn" @click="triggerImport">{{ t('exercises.import') }}</button>
        <input
          ref="importInput"
          type="file"
          accept="application/json,.json"
          class="exercises__file-input"
          @change="handleImportFile"
        />
        <span v-if="importState?.kind === 'ok'" class="exercises__io-message">
          {{ t('exercises.imported', importState.imported, { n: importState.imported }) }}
          <template v-if="importState.skipped > 0">
            {{ t('exercises.skipped', importState.skipped, { n: importState.skipped }) }}
          </template>
        </span>
        <span v-else-if="importState?.kind === 'error'" class="exercises__io-message">
          {{ t('exercises.importFailed', { msg: t(importState.code) }) }}
        </span>
      </div>
    </header>

    <!-- 站内判题专区（原型：3 道入门题） -->
    <section class="judge-zone">
      <h2>{{ t('exercises.judgeZoneTitle') }}</h2>
      <p class="judge-zone__desc">{{ t('exercises.judgeZoneDesc') }}</p>
      <div class="judge-zone__cards">
        <button
          v-for="ex in judgeable"
          :key="ex.id"
          type="button"
          class="judge-card"
          @click="openJudge(ex.slug)"
        >
          <span class="judge-card__name">{{ ex.name }}</span>
          <span class="judge-card__cta">{{ t('exercises.judgeCta') }}</span>
        </button>
      </div>
    </section>

    <section class="exercises__track">
      <h2>{{ t('exercises.trackJs') }}</h2>
      <ExerciseGroup
        v-for="group in jsGroups"
        :key="'js-' + group.key"
        :title="group.title"
        :exercises="group.exercises"
      />
    </section>

    <section class="exercises__track">
      <h2>{{ t('exercises.trackVue') }}</h2>
      <ExerciseGroup
        v-for="group in vueGroups"
        :key="'vue-' + group.key"
        :title="group.title"
        :exercises="group.exercises"
      />
    </section>

    <footer class="exercises__footer">
      <p>
        {{ t('exercises.sourceNote', { js: 'Exercism JavaScript', vue: 'vuejs-challenges' }) }}
        <a
          :href="exercisesJs.source.url"
          target="_blank"
          rel="noopener noreferrer"
          >Exercism JavaScript</a
        >
        （
        <a
          :href="exercisesJs.source.licenseUrl"
          target="_blank"
          rel="noopener noreferrer"
          >MIT</a
        >
        ）
        <a
          :href="exercisesVue.source.url"
          target="_blank"
          rel="noopener noreferrer"
          >vuejs-challenges</a
        >
        （
        <a
          :href="exercisesVue.source.licenseUrl"
          target="_blank"
          rel="noopener noreferrer"
          >MIT</a
        >
        ）
      </p>
    </footer>
  </div>
</template>

<style scoped>
.container-wide {
  max-width: 960px;
  margin: 0 auto;
  padding: 2rem 1.25rem;
}

.exercises__header {
  margin-bottom: 1.5rem;
}

.exercises__desc {
  color: var(--color-text-secondary);
}

.exercises__progress {
  margin: 1rem 0;
  max-width: 480px;
}

.exercises__io {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
}

.btn {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  padding: 0.4rem 1rem;
  cursor: pointer;
  color: var(--color-text);
}

.btn:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.exercises__file-input {
  display: none;
}

.exercises__io-message {
  color: var(--color-text-secondary);
  font-size: 0.85rem;
}

.exercises__track h2 {
  font-size: 1.2rem;
  margin: 1.5rem 0 0.75rem;
}

/* 站内判题专区 */
.judge-zone {
  margin: 1.5rem 0 2rem;
  padding: 1.25rem;
  background-color: var(--color-accent-soft);
  border: 1px solid var(--color-accent);
  border-radius: var(--radius-card);
}

.judge-zone h2 {
  font-size: 1.2rem;
  margin: 0 0 0.4rem;
}

.judge-zone__desc {
  color: var(--color-text-secondary);
  font-size: 0.9rem;
  margin: 0 0 1rem;
}

.judge-zone__cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.75rem;
}

.judge-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  background-color: var(--color-card);
  border: 1px solid var(--color-accent);
  border-radius: var(--radius-control);
  padding: 0.9rem 1rem;
  cursor: pointer;
  text-align: left;
  color: var(--color-text);
}

.judge-card:hover {
  background-color: var(--color-accent);
  color: #fff;
}

.judge-card__name {
  font-weight: 600;
  font-family: ui-monospace, 'Cascadia Code', 'SF Mono', Consolas, monospace;
}

.judge-card__cta {
  font-size: 0.85rem;
  color: var(--color-accent);
}

.judge-card:hover .judge-card__cta {
  color: #fff;
}

.exercises__footer {
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font-size: 0.85rem;
}
</style>
