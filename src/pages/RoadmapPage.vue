<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ModuleSection from '@/components/roadmap/ModuleSection.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import { useProgress } from '@/composables/useProgress'
import roadmap from '@/data/roadmap.json'

const route = useRoute()
const router = useRouter()

const {
  totalCount,
  completedCount,
  overallProgress,
  exportJson,
  importJson,
} = useProgress()

// 记录哪些模块被强制展开（用于 focus 定位）
const openModules = ref(new Set())

onMounted(async () => {
  const focusId = route.query.focus
  if (focusId) {
    // 找到目标章节所属模块并展开
    const targetModule = roadmap.modules.find((m) =>
      m.chapters.some((c) => c.id === focusId),
    )
    if (targetModule) {
      openModules.value.add(targetModule.id)
      await nextTick()
      // 滚动到目标章节
      const el = document.getElementById(focusId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
    // 清掉 query，避免刷新重复滚动
    router.replace({ query: {} })
  }
})

// 模块展开状态（默认关闭，除非被 focus 强制展开）
function isModuleOpen(moduleId) {
  return openModules.value.has(moduleId)
}

// 导出进度
function handleExport() {
  const json = exportJson()
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const date = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `js-vue-lab-progress-${date}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// 导入进度
const importInput = ref(null)
const importMessage = ref('')

function triggerImport() {
  importInput.value.click()
}

async function handleImportFile(event) {
  const file = event.target.files[0]
  if (!file) return
  try {
    const text = await file.text()
    const result = importJson(text)
    importMessage.value = `已导入 ${result.imported} 条进度` +
      (result.skipped > 0 ? `，跳过 ${result.skipped} 条未知条目` : '')
  } catch (err) {
    importMessage.value = `导入失败：${err.message}`
  } finally {
    event.target.value = ''
  }
}
</script>

<template>
  <div class="container-wide">
    <header class="roadmap__header">
      <h1>学习路线</h1>
      <p class="roadmap__desc">
        按顺序学习 JavaScript 和 Vue 3。学完一节就「标记完成」，进度会自动保存在本机。
      </p>

      <div class="roadmap__progress">
        <ProgressBar
          :value="overallProgress"
          :label="`已完成 ${completedCount} / ${totalCount} 章`"
        />
      </div>

      <div class="roadmap__io">
        <button type="button" class="btn" @click="handleExport">导出进度</button>
        <button type="button" class="btn" @click="triggerImport">导入进度</button>
        <input
          ref="importInput"
          type="file"
          accept="application/json,.json"
          class="roadmap__file-input"
          @change="handleImportFile"
        />
        <span v-if="importMessage" class="roadmap__io-message">{{ importMessage }}</span>
      </div>
    </header>

    <div class="roadmap__modules">
      <ModuleSection
        v-for="module in roadmap.modules"
        :key="module.id"
        :module="module"
        :default-open="isModuleOpen(module.id)"
      />
    </div>
  </div>
</template>

<style scoped>
.container-wide {
  max-width: 960px;
  margin: 0 auto;
  padding: 2rem 1.25rem;
}

.roadmap__header {
  margin-bottom: 1.5rem;
}

.roadmap__desc {
  color: var(--color-text-secondary);
}

.roadmap__progress {
  margin: 1rem 0;
  max-width: 480px;
}

.roadmap__io {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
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

.roadmap__file-input {
  display: none;
}

.roadmap__io-message {
  color: var(--color-text-secondary);
  font-size: 0.85rem;
}
</style>
