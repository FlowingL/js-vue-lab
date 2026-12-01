// Vue 练习场的纯逻辑：固定版本、默认计数器 SFC、本地存储、错误码参照表链接。
// 与 @vue/repl 解耦，便于单元测试。
import { i18n } from '@/i18n'

// 固定的 Vue 版本（与 package-lock.json 里 vue 实际版本对齐）
export const VUE_VERSION = '3.5.46'

// localStorage 键（独立于 JS 练习场的 'js-vue-lab-playground'）
export const VUE_STORAGE_KEY = 'js-vue-lab-vue-playground'

// 默认示例：一个计数器组件（按语言）
const DEFAULT_VUE_SFC_BY_LOCALE = {
  zh: `<script setup>
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <button @click="count++">点击了 {{ count }} 次</button>
</template>
`,
  en: `<script setup>
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <button @click="count++">Clicked {{ count }} times</button>
</template>
`,
  es: `<script setup>
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <button @click="count++">Clics: {{ count }}</button>
</template>
`,
}

// 取当前语言的默认 SFC
export function getDefaultVueSfc() {
  return DEFAULT_VUE_SFC_BY_LOCALE[i18n.global.locale.value] || DEFAULT_VUE_SFC_BY_LOCALE.zh
}

// 判断某段代码是否是「任意一种语言的默认模板」（用于切语言时智能替换）
export function isDefaultVueSfc(code) {
  return Object.values(DEFAULT_VUE_SFC_BY_LOCALE).some((s) => s === code)
}

// 兼容导出：中文版作为基准（供旧引用）
export const DEFAULT_VUE_SFC = getDefaultVueSfc()

// Vue 官方错误码参照表链接（按语言）
const ERROR_REF_COMPILER_BY_LOCALE = {
  zh: 'https://cn.vuejs.org/error-reference/#compiler-errors',
  en: 'https://vuejs.org/error-reference/#compiler-errors',
  es: 'https://vuejs.org/error-reference/#compiler-errors',
}
const ERROR_REF_RUNTIME_BY_LOCALE = {
  zh: 'https://cn.vuejs.org/error-reference/#runtime-errors',
  en: 'https://vuejs.org/error-reference/#runtime-errors',
  es: 'https://vuejs.org/error-reference/#runtime-errors',
}

export function getErrorRefCompiler() {
  return ERROR_REF_COMPILER_BY_LOCALE[i18n.global.locale.value] || ERROR_REF_COMPILER_BY_LOCALE.zh
}
export function getErrorRefRuntime() {
  return ERROR_REF_RUNTIME_BY_LOCALE[i18n.global.locale.value] || ERROR_REF_RUNTIME_BY_LOCALE.zh
}

export const ERROR_REF_COMPILER = getErrorRefCompiler()
export const ERROR_REF_RUNTIME = getErrorRefRuntime()

// 从 localStorage 读取保存的序列化 hash，没有则返回 null
export function loadVueHash() {
  try {
    return localStorage.getItem(VUE_STORAGE_KEY)
  } catch {
    return null
  }
}

// 保存序列化 hash 到 localStorage，失败静默忽略
export function saveVueHash(hash) {
  try {
    localStorage.setItem(VUE_STORAGE_KEY, hash)
  } catch {
    // 隐私模式等场景下忽略
  }
}
