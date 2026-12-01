<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import CodeEditor from '@/components/playground/CodeEditor.vue'
import ConsolePanel from '@/components/playground/ConsolePanel.vue'
import JudgeInstruction from '@/components/judge/JudgeInstruction.vue'
import JudgeResultList from '@/components/judge/JudgeResultList.vue'
import { useJudge, judgeExerciseName } from '@/composables/useJudge'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const slug = route.params.slug

const {
  loading,
  loadError,
  instructions,
  solutionCode,
  results,
  summary,
  running,
  solutionErrorLine,
  outputs,
  load,
  initSandbox,
  run,
  stop,
  reset,
  saveSolution,
  destroy,
  hintFor,
} = useJudge(slug)

const sandboxContainer = ref(null)

// 解答代码变化时自动保存
watch(solutionCode, () => {
  saveSolution()
})

onMounted(async () => {
  const ok = await load(sandboxContainer.value)
  if (ok) initSandbox()
})

onBeforeUnmount(() => {
  destroy()
})

function goBack() {
  router.push('/exercises')
}
</script>

<template>
  <div class="judge container-wide">
    <!-- 工具栏 -->
    <div class="judge__toolbar">
      <button type="button" class="btn" @click="goBack">{{ t('judge.back') }}</button>
      <span class="judge__title">{{ judgeExerciseName(slug) }}</span>
      <div class="judge__actions">
        <button type="button" class="btn btn--primary" :disabled="running || loading" @click="run">
          {{ t('judge.run') }}
        </button>
        <button type="button" class="btn" :disabled="!running" @click="stop">{{ t('judge.stop') }}</button>
        <button type="button" class="btn" @click="reset">{{ t('judge.reset') }}</button>
      </div>
    </div>

    <!-- 加载失败 -->
    <div v-if="loadError" class="judge__error">
      <p>{{ loadError }}</p>
      <p>{{ t('judge.loadFailedHint') }}</p>
      <button type="button" class="btn" @click="goBack">{{ t('judge.backAlt') }}</button>
    </div>

    <!-- 加载中 -->
    <div v-else-if="loading" class="judge__loading">{{ t('judge.loading') }}</div>

    <!-- 主体 -->
    <div v-else class="judge__body">
      <div class="judge__instruction">
        <JudgeInstruction
          :markdown="instructions"
          :slug="slug"
          source-url="https://github.com/exercism/javascript/tree/main/exercises/practice"
          license-url="https://github.com/exercism/javascript/blob/main/LICENSE"
        />
      </div>

      <div class="judge__editor">
        <CodeEditor
          v-model="solutionCode"
          syntax-mode="module"
          :error-line="solutionErrorLine"
          @run="run"
        />
      </div>

      <div class="judge__output">
        <JudgeResultList :summary="summary" :results="results" :hint-for="hintFor" />

        <details class="judge__console" open>
          <summary>{{ t('judge.consoleTitle') }}</summary>
          <ConsolePanel :outputs="outputs" />
        </details>
      </div>
    </div>

    <!-- 隐藏沙箱容器 -->
    <div ref="sandboxContainer" class="judge__sandbox" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
.container-wide {
  max-width: 1280px;
  margin: 0 auto;
  padding: 1.5rem 1.25rem;
}

.judge__toolbar {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.judge__title {
  font-family: var(--font-heading);
  font-size: 1.1rem;
  font-weight: 600;
}

.judge__actions {
  margin-left: auto;
  display: flex;
  gap: 0.5rem;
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

.btn--primary {
  background-color: var(--color-accent);
  border-color: var(--color-accent);
  color: #fff;
}

.btn--primary:hover {
  background-color: var(--color-accent-hover);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.judge__error,
.judge__loading {
  padding: 2rem;
  text-align: center;
  color: var(--color-text-secondary);
}

.judge__body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  grid-template-areas:
    'instruction editor'
    'instruction output';
}

.judge__instruction {
  grid-area: instruction;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background-color: var(--color-card);
  overflow: auto;
  max-height: 70vh;
}

.judge__editor {
  grid-area: editor;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  overflow: hidden;
  min-height: 300px;
}

.judge__output {
  grid-area: output;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background-color: var(--color-card);
  overflow: auto;
}

.judge__console summary {
  cursor: pointer;
  padding: 0.5rem 0.75rem;
  color: var(--color-text-secondary);
  border-top: 1px solid var(--color-border);
}

.judge__sandbox {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  visibility: hidden;
}

@media (max-width: 900px) {
  .judge__body {
    grid-template-columns: 1fr;
    grid-template-areas:
      'instruction'
      'editor'
      'output';
  }
}
</style>
