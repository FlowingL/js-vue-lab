import { describe, it, expect, beforeEach } from 'vitest'
import {
  VUE_VERSION,
  VUE_STORAGE_KEY,
  DEFAULT_VUE_SFC,
  ERROR_REF_COMPILER,
  ERROR_REF_RUNTIME,
  loadVueHash,
  saveVueHash,
} from './useVuePlayground'

describe('useVuePlayground 常量与默认示例', () => {
  it('VUE_VERSION 是固定版本', () => {
    expect(VUE_VERSION).toBe('3.5.46')
  })

  it('默认示例是含 script setup 和 template 的计数器', () => {
    expect(DEFAULT_VUE_SFC).toContain('<script setup>')
    expect(DEFAULT_VUE_SFC).toContain('<template>')
    expect(DEFAULT_VUE_SFC).toContain('ref')
    expect(DEFAULT_VUE_SFC).toContain('count')
  })

  it('错误码参照表链接指向正确的 section 锚点', () => {
    expect(ERROR_REF_COMPILER).toContain('#compiler-errors')
    expect(ERROR_REF_RUNTIME).toContain('#runtime-errors')
  })
})

describe('useVuePlayground 本地存储', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('无保存值时 loadVueHash 返回 null', () => {
    expect(loadVueHash()).toBeNull()
  })

  it('saveVueHash 后 loadVueHash 能读回', () => {
    saveVueHash('#test-hash')
    expect(loadVueHash()).toBe('#test-hash')
  })

  it('使用独立于 JS 练习场的存储键', () => {
    expect(VUE_STORAGE_KEY).not.toBe('js-vue-lab-playground')
  })
})
