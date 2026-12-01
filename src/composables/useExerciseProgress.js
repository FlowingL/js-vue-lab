import { ref, computed, watch } from 'vue'
import exercisesJs from '@/data/exercises-js.json'
import exercisesVue from '@/data/exercises-vue.json'

const STORAGE_KEY = 'js-vue-lab-exercises-progress'

// 合并所有题目（扁平数组）
export const allExercises = [...exercisesJs.exercises, ...exercisesVue.exercises]

// 所有题目 id 集合（用于加载和导入校验）
const knownIds = new Set(allExercises.map((e) => e.id))

// 从 localStorage 读取进度
function loadCompleted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      if (data && typeof data.completed === 'object' && data.completed !== null) {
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

// 模块级单例
const completed = ref(loadCompleted())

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

// 练习题进度：复用 useProgress 的成熟模式，但用独立 key 和题目 id 集合。
export function useExerciseProgress() {
  const totalCount = knownIds.size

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

  function exportJson() {
    return JSON.stringify(
      {
        app: 'js-vue-lab',
        type: 'exercises-progress',
        version: 1,
        exportedAt: new Date().toISOString(),
        completed: completed.value,
      },
      null,
      2,
    )
  }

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
    exportJson,
    importJson,
  }
}

// 查询某章节关联的练习题
export function exercisesForChapter(chapterId) {
  return allExercises.filter((e) => e.chapterIds.includes(chapterId))
}
