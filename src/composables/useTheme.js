import { ref, watch } from 'vue'

const STORAGE_KEY = 'js-vue-lab-theme'

// 判断系统是否偏好深色
function systemPrefersDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

// 读取保存的主题；没有保存时跟随系统
function getInitialTheme() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'light' || saved === 'dark') {
    return saved
  }
  return systemPrefersDark() ? 'dark' : 'light'
}

// 单例状态：所有组件共享同一个主题值
const theme = ref(getInitialTheme())

// 把主题同步到 <html data-theme="...">，供 CSS 变量切换
watch(
  theme,
  (value) => {
    document.documentElement.dataset.theme = value
  },
  { immediate: true },
)

// 切换并记住用户的选择
function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  localStorage.setItem(STORAGE_KEY, theme.value)
}

export function useTheme() {
  return { theme, toggleTheme }
}
