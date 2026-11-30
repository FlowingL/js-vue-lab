// Vitest 全局测试初始化：jsdom 未实现 matchMedia，这里提供一个最小 mock，
// 让 useTheme 里的系统主题探测在测试环境下能正常工作。
import { vi } from 'vitest'

if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}
