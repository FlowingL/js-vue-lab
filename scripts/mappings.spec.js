import { describe, it, expect } from 'vitest'
import {
  JS_CONCEPT_TO_CHAPTER,
  VUE_DIR_TO_CHAPTER,
  JS_EXERCISE_URL,
  VUE_EXERCISE_URL,
  jsExerciseId,
  vueExerciseId,
  conceptsToChapterIds,
} from './mappings.js'

describe('mappings.js 映射表', () => {
  it('JS 知识点映射到合法章节 id 或 null', () => {
    for (const [concept, chapterId] of Object.entries(JS_CONCEPT_TO_CHAPTER)) {
      expect(typeof concept).toBe('string')
      if (chapterId !== null) {
        expect(chapterId).toMatch(/^[a-z]+-[a-z-]+$/)
      }
    }
  })

  it('Vue 目录映射到合法章节 id', () => {
    for (const [dirname, chapterId] of Object.entries(VUE_DIR_TO_CHAPTER)) {
      expect(dirname).toMatch(/^\d+-/)
      expect(chapterId).toMatch(/^vue-/)
    }
  })

  it('链接模板正确', () => {
    expect(JS_EXERCISE_URL('hello-world')).toBe(
      'https://exercism.org/tracks/javascript/exercises/hello-world',
    )
    expect(VUE_EXERCISE_URL('1-hello-word')).toContain(
      '/questions/1-hello-word/README.zh-CN.md',
    )
  })

  it('id 规则正确', () => {
    expect(jsExerciseId('hello-world')).toBe('js-hello-world')
    expect(vueExerciseId('1-hello-word')).toBe('vue-1-hello-word')
  })
})

describe('conceptsToChapterIds', () => {
  it('映射知识点并去重', () => {
    const ids = conceptsToChapterIds(['arrays', 'arrays', 'strings'])
    expect(ids).toEqual(['data-types-array', 'data-types-string'])
  })

  it('未映射的知识点被忽略，null 不进入结果', () => {
    const ids = conceptsToChapterIds(['arrays', 'unknown-concept', 'randomness'])
    expect(ids).toEqual(['data-types-array'])
  })

  it('空数组返回空', () => {
    expect(conceptsToChapterIds([])).toEqual([])
    expect(conceptsToChapterIds(null)).toEqual([])
  })
})
