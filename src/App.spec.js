import { describe, it, expect, beforeAll } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createWebHashHistory } from 'vue-router'

import App from '@/App.vue'
import HomePage from '@/pages/HomePage.vue'
import i18n from '@/i18n'

// 用一个最小路由实例来挂载 App，验证导航能正常渲染
function mountWithRouter() {
  const router = createRouter({
    history: createWebHashHistory(),
    routes: [
      { path: '/', component: HomePage },
      { path: '/about', component: { template: '<div>关于</div>' } },
    ],
  })
  return { router, wrapper: mount(App, { global: { plugins: [router, i18n] } }) }
}

describe('App 基础渲染', () => {
  beforeAll(() => {
    // 强制中文，避免测试环境默认语言（英文）影响断言
    i18n.global.locale.value = 'zh'
  })

  it('渲染顶部站名和首页标题', async () => {
    const { router, wrapper } = mountWithRouter()
    // 等待路由就绪，让 RouterView 渲染首页
    router.push('/')
    await router.isReady()

    expect(wrapper.text()).toContain('js-vue-lab')
    expect(wrapper.text()).toContain('系统学习 JavaScript 与 Vue 3')
  })

  it('导航链接使用 hash 模式路径', () => {
    const { router } = mountWithRouter()
    // hash 模式的路由解析结果应带 # 前缀
    const resolved = router.resolve('/about')
    expect(resolved.href).toBe('#/about')
  })
})
