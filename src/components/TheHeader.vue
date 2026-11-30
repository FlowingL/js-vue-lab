<script setup>
import { ref } from 'vue'
import { useTheme } from '@/composables/useTheme'

const { theme, toggleTheme } = useTheme()

// 导航项：path 对应 router 配置，label 是显示文字
const navItems = [
  { path: '/', label: '首页' },
  { path: '/roadmap', label: '学习路线' },
  { path: '/js-playground', label: 'JS 练习场' },
  { path: '/vue-playground', label: 'Vue 练习场' },
  { path: '/exercises', label: '练习题' },
  { path: '/about', label: '关于' },
]

// 窄屏下控制导航是否展开
const menuOpen = ref(false)
</script>

<template>
  <header class="header">
    <div class="header__inner">
      <RouterLink to="/" class="brand" @click="menuOpen = false">js-vue-lab</RouterLink>

      <!-- 窄屏折叠按钮：点开/收起导航 -->
      <button
        class="menu-toggle"
        type="button"
        :aria-expanded="menuOpen"
        aria-label="打开或收起导航菜单"
        @click="menuOpen = !menuOpen"
      >
        <span class="menu-toggle__line" :class="{ 'is-open': menuOpen }"></span>
        <span class="menu-toggle__line" :class="{ 'is-open': menuOpen }"></span>
        <span class="menu-toggle__line" :class="{ 'is-open': menuOpen }"></span>
      </button>

      <nav class="nav" :class="{ 'nav--open': menuOpen }" aria-label="主导航">
        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav__link"
          @click="menuOpen = false"
        >
          {{ item.label }}
        </RouterLink>

        <button
          class="theme-toggle"
          type="button"
          :aria-label="theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'"
          @click="toggleTheme"
        >
          <span aria-hidden="true">{{ theme === 'dark' ? '☀' : '☾' }}</span>
        </button>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  background-color: var(--color-card);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.header__inner {
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 3.5rem;
  flex-wrap: wrap;
}

.brand {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-text);
}

.brand:hover {
  text-decoration: none;
  color: var(--color-accent);
}

.nav {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.nav__link {
  padding: 0.4rem 0.7rem;
  border-radius: var(--radius-control);
  color: var(--color-text-secondary);
}

.nav__link:hover {
  color: var(--color-text);
  background-color: var(--color-bg);
  text-decoration: none;
}

/* 当前激活的导航项 */
.nav__link.router-link-exact-active {
  color: var(--color-accent);
  background-color: var(--color-accent-soft);
}

.theme-toggle {
  margin-left: 0.5rem;
  border: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-text);
  width: 2.25rem;
  height: 2.25rem;
  border-radius: var(--radius-control);
  cursor: pointer;
  font-size: 1rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.theme-toggle:hover {
  border-color: var(--color-accent);
}

/* 折叠按钮默认只在窄屏显示 */
.menu-toggle {
  display: none;
  flex-direction: column;
  gap: 4px;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  padding: 0.55rem;
  cursor: pointer;
}

.menu-toggle__line {
  width: 1.25rem;
  height: 2px;
  background-color: var(--color-text);
  transition: transform 0.2s ease, opacity 0.2s ease;
}

/* 窄屏布局：导航折叠到按钮后面 */
@media (max-width: 760px) {
  .menu-toggle {
    display: flex;
  }

  .nav {
    flex-basis: 100%;
    flex-direction: column;
    align-items: stretch;
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.25s ease;
  }

  .nav--open {
    max-height: 400px;
    padding-bottom: 0.75rem;
  }

  .nav__link {
    padding: 0.6rem 0.75rem;
  }

  .theme-toggle {
    margin: 0.5rem 0 0;
    align-self: flex-start;
  }
}
</style>
