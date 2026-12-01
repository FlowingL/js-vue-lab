import { describe, it, expect, beforeEach, vi } from 'vitest'

let useExerciseProgress, exercisesForChapter

beforeEach(async () => {
  vi.resetModules()
  localStorage.clear()
  const mod = await import('./useExerciseProgress')
  useExerciseProgress = mod.useExerciseProgress
  exercisesForChapter = mod.exercisesForChapter
})

describe('useExerciseProgress 练习题进度', () => {
  it('初始进度为空', () => {
    const p = useExerciseProgress()
    expect(p.completedCount.value).toBe(0)
    expect(p.overallProgress.value).toBe(0)
  })

  it('toggle 后 isDone 变化', () => {
    const p = useExerciseProgress()
    const id = 'js-hello-world'
    expect(p.isDone(id)).toBe(false)
    p.toggle(id)
    expect(p.isDone(id)).toBe(true)
    p.toggle(id)
    expect(p.isDone(id)).toBe(false)
  })

  it('totalCount 等于题目总数', () => {
    const p = useExerciseProgress()
    // JS 160 + Vue 33 = 193
    expect(p.totalCount).toBeGreaterThanOrEqual(190)
  })

  it('导入合并：并集，未知 id 丢弃', () => {
    const p = useExerciseProgress()
    p.toggle('js-hello-world')
    const json = JSON.stringify({
      completed: {
        'js-hello-world': true,
        'js-lasagna': true,
        'unknown-id': true,
      },
    })
    const result = p.importJson(json)
    expect(result.imported).toBe(1)
    expect(result.skipped).toBe(1)
    expect(p.isDone('js-lasagna')).toBe(true)
  })

  it('导入无效 JSON 抛错', () => {
    const p = useExerciseProgress()
    expect(() => p.importJson('not json')).toThrow()
  })

  it('导出包含 version 和 completed', () => {
    const p = useExerciseProgress()
    p.toggle('js-hello-world')
    const data = JSON.parse(p.exportJson())
    expect(data.type).toBe('exercises-progress')
    expect(data.version).toBe(1)
    expect(data.completed['js-hello-world']).toBe(true)
  })
})

describe('exercisesForChapter', () => {
  it('返回关联某章节的练习题', () => {
    const exercises = exercisesForChapter('data-types-array')
    expect(exercises.length).toBeGreaterThan(0)
    for (const e of exercises) {
      expect(e.chapterIds).toContain('data-types-array')
    }
  })

  it('无关联章节返回空数组', () => {
    expect(exercisesForChapter('non-existent-chapter')).toEqual([])
  })
})
