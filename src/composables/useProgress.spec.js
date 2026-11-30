import { describe, it, expect, beforeEach, vi } from 'vitest'

// 每个用例前清空 localStorage 并重新加载模块，避免单例状态污染
let useProgress
beforeEach(async () => {
  vi.resetModules()
  localStorage.clear()
  const mod = await import('./useProgress')
  useProgress = mod.useProgress
})

describe('useProgress 进度管理', () => {
  it('初始进度为空', () => {
    const p = useProgress()
    expect(p.completedCount.value).toBe(0)
    expect(p.overallProgress.value).toBe(0)
  })

  it('toggle 后 isDone 变化', () => {
    const p = useProgress()
    const id = 'js-basics-variables'
    expect(p.isDone(id)).toBe(false)
    p.toggle(id)
    expect(p.isDone(id)).toBe(true)
    p.toggle(id)
    expect(p.isDone(id)).toBe(false)
  })

  it('总进度 = 完成数 / 120', () => {
    const p = useProgress()
    expect(p.totalCount).toBe(120)
    p.toggle('js-basics-variables')
    p.toggle('js-basics-intro')
    expect(p.completedCount.value).toBe(2)
    expect(p.overallProgress.value).toBeCloseTo(2 / 120)
  })

  it('moduleProgress 计算正确', () => {
    const p = useProgress()
    p.toggle('js-basics-variables')
    // js-basics 模块有 19 章
    expect(p.moduleProgress('js-basics')).toBeCloseTo(1 / 19)
  })

  it('nextChapter 返回第一个未完成章节', () => {
    const p = useProgress()
    const next = p.nextChapter()
    expect(next).toBeTruthy()
    expect(next.id).toBe('js-basics-intro')
  })

  it('全部完成后 nextChapter 返回 null', () => {
    const p = useProgress()
    for (const module of roadmapModules()) {
      for (const chapter of module.chapters) {
        p.toggle(chapter.id)
      }
    }
    expect(p.nextChapter()).toBeNull()
  })

  it('导入合并：并集，未知 id 丢弃', () => {
    const p = useProgress()
    p.toggle('js-basics-intro')
    const json = JSON.stringify({
      completed: {
        'js-basics-variables': true,
        'js-basics-intro': true,
        'unknown-id': true,
      },
    })
    const result = p.importJson(json)
    expect(result.imported).toBe(1) // 只新增 variables
    expect(result.skipped).toBe(1) // unknown-id 丢弃
    expect(p.isDone('js-basics-variables')).toBe(true)
    expect(p.isDone('js-basics-intro')).toBe(true)
  })

  it('导入无效 JSON 抛错', () => {
    const p = useProgress()
    expect(() => p.importJson('not json')).toThrow()
  })

  it('导出包含 version 和 completed', () => {
    const p = useProgress()
    p.toggle('js-basics-intro')
    const data = JSON.parse(p.exportJson())
    expect(data.app).toBe('js-vue-lab')
    expect(data.version).toBe(1)
    expect(data.completed['js-basics-intro']).toBe(true)
  })
})

// 辅助：读取 roadmap 模块（从 useProgress 导出的 roadmap）
function roadmapModules() {
  return roadmap.modules
}

import roadmap from '@/data/roadmap.json'
