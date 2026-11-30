// Vue 练习场的纯逻辑：固定版本、默认计数器 SFC、本地存储、错误码参照表链接。
// 与 @vue/repl 解耦，便于单元测试。

// 固定的 Vue 版本（与 package-lock.json 里 vue 实际版本对齐）
export const VUE_VERSION = '3.5.46'

// localStorage 键（独立于 JS 练习场的 'js-vue-lab-playground'）
export const VUE_STORAGE_KEY = 'js-vue-lab-vue-playground'

// 默认示例：一个计数器组件
export const DEFAULT_VUE_SFC = `<script setup>
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <button @click="count++">点击了 {{ count }} 次</button>
</template>
`

// Vue 官方错误码参照表链接（只有 section 级锚点，没有逐码锚点）
export const ERROR_REF_COMPILER = 'https://cn.vuejs.org/error-reference/#compiler-errors'
export const ERROR_REF_RUNTIME = 'https://cn.vuejs.org/error-reference/#runtime-errors'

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
