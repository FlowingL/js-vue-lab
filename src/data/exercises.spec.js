import { describe, it, expect } from 'vitest'
import exercisesJs from './exercises-js.json'
import exercisesVue from './exercises-vue.json'
import roadmap from './roadmap.json'

const roadmapChapterIds = new Set(roadmap.modules.flatMap((m) => m.chapters.map((c) => c.id)))

describe('exercises-js.json 数据完整性', () => {
  it('包含来源、许可证和生成日期', () => {
    expect(exercisesJs.source).toBeTruthy()
    expect(exercisesJs.source.license).toBe('MIT')
    expect(exercisesJs.source.licenseUrl).toBeTruthy()
    expect(exercisesJs.generatedAt).toBeTruthy()
  })

  it('题目数量为 active 题目（下限 150）', () => {
    expect(exercisesJs.exercises.length).toBeGreaterThanOrEqual(150)
  })

  it('题目 id 全局唯一且都是 js- 前缀', () => {
    const ids = exercisesJs.exercises.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) {
      expect(id).toMatch(/^js-/)
    }
  })

  it('chapterIds 要么为空，要么都是合法的 roadmap 章节 id', () => {
    for (const ex of exercisesJs.exercises) {
      for (const chapterId of ex.chapterIds) {
        expect(roadmapChapterIds.has(chapterId)).toBe(true)
      }
    }
  })

  it('题目链接都是 https', () => {
    for (const ex of exercisesJs.exercises) {
      expect(ex.url).toMatch(/^https:\/\//)
    }
  })

  it('practice 题有难度，concept 题难度为 null', () => {
    for (const ex of exercisesJs.exercises) {
      if (ex.type === 'practice') {
        expect(typeof ex.difficulty).toBe('number')
        expect(ex.difficulty).toBeGreaterThanOrEqual(1)
        expect(ex.difficulty).toBeLessThanOrEqual(9)
      } else {
        expect(ex.difficulty).toBeNull()
      }
    }
  })
})

describe('exercises-vue.json 数据完整性', () => {
  it('包含来源、许可证和生成日期', () => {
    expect(exercisesVue.source).toBeTruthy()
    expect(exercisesVue.source.license).toBe('MIT')
    expect(exercisesVue.generatedAt).toBeTruthy()
  })

  it('题目数量为 33 题（下限 30）', () => {
    expect(exercisesVue.exercises.length).toBeGreaterThanOrEqual(30)
  })

  it('题目 id 全局唯一且都是 vue- 前缀', () => {
    const ids = exercisesVue.exercises.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) {
      expect(id).toMatch(/^vue-/)
    }
  })

  it('chapterIds 都是合法的 roadmap 章节 id', () => {
    for (const ex of exercisesVue.exercises) {
      for (const chapterId of ex.chapterIds) {
        expect(roadmapChapterIds.has(chapterId)).toBe(true)
      }
    }
  })

  it('题目链接指向 vuejs-challenges 的 README.zh-CN.md', () => {
    for (const ex of exercisesVue.exercises) {
      expect(ex.url).toMatch(/github\.com\/webfansplz\/vuejs-challenges\/blob\/main\/questions\//)
      expect(ex.url).toMatch(/README\.zh-CN\.md$/)
    }
  })

  it('难度取值合法', () => {
    const valid = ['warm', 'easy', 'medium', 'hard']
    for (const ex of exercisesVue.exercises) {
      expect(valid).toContain(ex.difficulty)
    }
  })
})

describe('两题库 id 无交集', () => {
  it('JS 和 Vue 题目 id 不重叠', () => {
    const jsIds = new Set(exercisesJs.exercises.map((e) => e.id))
    const vueIds = exercisesVue.exercises.map((e) => e.id)
    for (const id of vueIds) {
      expect(jsIds.has(id)).toBe(false)
    }
  })
})
