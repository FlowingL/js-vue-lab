import { ref, computed, watch } from 'vue'
import roadmap from '@/data/roadmap.json'

const STORAGE_KEY = 'js-vue-lab-progress'

// 所有章节 id 的集合，用于导入时校验
const knownIds = new Set(roadmap.modules.flatMap((m) => m.chapters.map((c) => c.id)))

// 按模块→章节顺序展开所有章节，用于「继续学习」定位
const orderedChapters = roadmap.modules.flatMap((m) =>
  m.chapters.map((c) => ({ moduleId: m.id, ...c })),
)

// 从 localStorage 读取进度；没有则空
function loadCompleted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      if (data && typeof data.completed === 'object' && data.completed !== null) {
        // 只保留已知的章节 id
        const result = {}
        for (const [id, value] of Object.entries(data.completed)) {
          if (knownIds.has(id) && value) {
            result[id] = true
          }
        }
        return result
      }
    }
  } catch {
    // 解析失败则从头开始
  }
  return {}
}

// 模块级单例：HomePage 和 RoadmapPage 共享同一份进度
const completed = ref(loadCompleted())

// 防抖持久化
let saveTimer = null
watch(
  completed,
  (value) => {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, completed: value }))
      } catch {
        // 存储失败忽略
      }
    }, 200)
  },
  { deep: true },
)

export function useProgress() {
  const totalCount = orderedChapters.length

  const completedCount = computed(() => Object.keys(completed.value).length)

  const overallProgress = computed(() =>
    totalCount === 0 ? 0 : completedCount.value / totalCount,
  )

  function isDone(id) {
    return completed.value[id] === true
  }

  function toggle(id) {
    if (isDone(id)) {
      const next = { ...completed.value }
      delete next[id]
      completed.value = next
    } else {
      completed.value = { ...completed.value, [id]: true }
    }
  }

  // 某模块的完成进度（0..1）
  function moduleProgress(moduleId) {
    const module = roadmap.modules.find((m) => m.id === moduleId)
    if (!module || module.chapters.length === 0) return 0
    const done = module.chapters.filter((c) => isDone(c.id)).length
    return done / module.chapters.length
  }

  // 某模块已完成章节数
  function moduleCompletedCount(moduleId) {
    const module = roadmap.modules.find((m) => m.id === moduleId)
    if (!module) return 0
    return module.chapters.filter((c) => isDone(c.id)).length
  }

  // 第一个未完成的章节（用于「继续学习」）
  function nextChapter() {
    return orderedChapters.find((c) => !isDone(c.id)) || null
  }

  // 导出为 JSON 字符串
  function exportJson() {
    return JSON.stringify(
      {
        app: 'js-vue-lab',
        type: 'progress',
        version: 1,
        exportedAt: new Date().toISOString(),
        completed: completed.value,
      },
      null,
      2,
    )
  }

  // 导入并合并（并集），返回 { imported, skipped }
  function importJson(text) {
    let data
    try {
      data = JSON.parse(text)
    } catch {
      throw Object.assign(new Error('progress.invalidJson'), { code: 'progress.invalidJson' })
    }
    if (!data || typeof data.completed !== 'object' || data.completed === null) {
      throw Object.assign(new Error('progress.badFormat'), { code: 'progress.badFormat' })
    }

    let imported = 0
    let skipped = 0
    const merged = { ...completed.value }
    for (const [id, value] of Object.entries(data.completed)) {
      if (!value) continue
      if (knownIds.has(id)) {
        if (!merged[id]) imported += 1
        merged[id] = true
      } else {
        skipped += 1
      }
    }
    completed.value = merged
    return { imported, skipped }
  }

  return {
    completed,
    totalCount,
    completedCount,
    overallProgress,
    isDone,
    toggle,
    moduleProgress,
    moduleCompletedCount,
    nextChapter,
    exportJson,
    importJson,
  }
}

export { roadmap }
