import { describe, it, expect, beforeEach, vi } from 'vitest'

let setStarter, consumeStarter, shouldReplace

beforeEach(async () => {
  vi.resetModules()
  const mod = await import('./useStarterCode')
  setStarter = mod.setStarter
  consumeStarter = mod.consumeStarter
  shouldReplace = mod.shouldReplace
})

describe('useStarterCode 一次性交接', () => {
  it('setStarter 后 consumeStarter 返回 payload', () => {
    setStarter({ chapterId: 'x', title: '变量', code: 'let a = 1', playground: 'js' })
    const payload = consumeStarter()
    expect(payload.chapterId).toBe('x')
  })

  it('consumeStarter 只消费一次', () => {
    setStarter({ code: 'let a = 1' })
    expect(consumeStarter()).toBeTruthy()
    expect(consumeStarter()).toBeNull()
  })
})

describe('shouldReplace 三态判定', () => {
  const defaultCode = 'console.log("默认")'

  it('当前为空 → apply', () => {
    expect(shouldReplace('', 'let a = 1', defaultCode)).toBe('apply')
  })

  it('当前等于默认代码 → apply', () => {
    expect(shouldReplace(defaultCode, 'let a = 1', defaultCode)).toBe('apply')
  })

  it('当前等于起始代码 → none', () => {
    expect(shouldReplace('let a = 1', 'let a = 1', defaultCode)).toBe('none')
  })

  it('当前是用户自己的代码 → confirm', () => {
    expect(shouldReplace('console.log("我的代码")', 'let a = 1', defaultCode)).toBe('confirm')
  })
})
