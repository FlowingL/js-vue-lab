<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { Repl, useStore } from '@vue/repl'
import CodeMirror from '@vue/repl/codemirror-editor'
import MobileHint from '@/components/playground/MobileHint.vue'
import StarterCodeBanner from '@/components/roadmap/StarterCodeBanner.vue'
import VueErrorPanel from '@/components/playground/VueErrorPanel.vue'
import { consumeStarter, shouldReplace } from '@/composables/useStarterCode'
import {
  VUE_VERSION,
  getDefaultVueSfc,
  isDefaultVueSfc,
  loadVueHash,
  saveVueHash,
} from '@/composables/useVuePlayground'
import { useTheme } from '@/composables/useTheme'

const { t, locale } = useI18n()
const { theme } = useTheme()

// 是否手机（复用 JS 练习场的提示逻辑）
const isMobile = ref(false)

// 待确认的起始代码
const pendingStarter = ref(null)

// 用固定版本 + 计数器默认模板创建 store；第二个参数传之前保存的 hash。
// 注意：useStore 的 template 参数期望一个 ref（内部通过 template.value 访问）。
const store = useStore(
  {
    vueVersion: ref(VUE_VERSION),
    template: ref({ welcomeSFC: getDefaultVueSfc() }),
  },
  loadVueHash(),
)

// 兜底：防止序列化 hash 里的 _version 覆盖固定版本
store.vueVersion = VUE_VERSION

// 注意：Repl 组件内部会自动调用 store.init()，这里不要再手动 init，避免重复编译

// 防抖保存到 localStorage
let saveTimer = null
watch(
  () => store.files,
  () => {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      saveVueHash(store.serialize())
    }, 300)
  },
  { deep: true },
)

// 重置为默认计数器
async function reset() {
  await store.setFiles({ 'App.vue': getDefaultVueSfc() })
}

onMounted(() => {
  isMobile.value = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
  handleIncomingStarter()
})

onBeforeUnmount(() => {
  clearTimeout(saveTimer)
})

// 切语言时：如果当前代码仍是「任意语言的默认模板」（用户没改过），
// 就替换成当前语言的默认模板；用户改过则保留不动。
watch(locale, async () => {
  const current = store.getFiles()['App.vue'] || ''
  if (isDefaultVueSfc(current)) {
    await store.setFiles({ 'App.vue': getDefaultVueSfc() })
  }
})

// 处理从学习路线带入的起始代码
async function handleIncomingStarter() {
  const starter = consumeStarter()
  if (!starter || starter.playground !== 'vue') return

  const current = store.getFiles()['App.vue'] || ''
  const action = shouldReplace(current, starter.code, getDefaultVueSfc())
  if (action === 'apply') {
    await store.setFiles({ 'App.vue': starter.code })
  } else if (action === 'confirm') {
    pendingStarter.value = starter
  }
  // 'none' 不操作
}

async function confirmStarter() {
  if (pendingStarter.value) {
    await store.setFiles({ 'App.vue': pendingStarter.value.code })
  }
  pendingStarter.value = null
}

function cancelStarter() {
  pendingStarter.value = null
}
</script>

<template>
  <div class="playground container-wide">
    <MobileHint v-if="isMobile" />

    <template v-else>
      <!-- 带入起始代码确认条 -->
      <StarterCodeBanner
        v-if="pendingStarter"
        :title="pendingStarter.title"
        @confirm="confirmStarter"
        @cancel="cancelStarter"
      />

      <!-- 工具栏：版本徽标 + 重置 -->
      <div class="playground__toolbar">
        <span class="playground__version">{{ t('vuePlayground.version', { version: store.vueVersion }) }}</span>
        <div class="playground__actions">
          <button type="button" class="btn" @click="reset">{{ t('vuePlayground.reset') }}</button>
        </div>
      </div>

      <!-- 编辑器 + 预览（Repl 组件内部处理） -->
      <div class="playground__repl">
        <Repl
          :store="store"
          :editor="CodeMirror"
          :theme="theme === 'dark' ? 'dark' : 'light'"
          :show-import-map="false"
          :show-ts-config="false"
          :show-compile-output="false"
          :clear-console="false"
        />
      </div>

      <!-- 自定义错误面板：展示全部编译错误 + 错误码参照表链接 -->
      <VueErrorPanel :errors="store.errors" />
    </template>
  </div>
</template>

<style scoped>
.container-wide {
  max-width: 1280px;
  margin: 0 auto;
  padding: 1.5rem 1.25rem;
}

.playground__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.playground__version {
  font-family: ui-monospace, 'Cascadia Code', 'SF Mono', Consolas, monospace;
  font-size: 0.85rem;
  color: var(--color-text-secondary);
  background-color: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  padding: 0.3rem 0.7rem;
}

.playground__actions {
  display: flex;
  gap: 0.5rem;
}

.btn {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  padding: 0.4rem 1rem;
  cursor: pointer;
  color: var(--color-text);
}

.btn:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.playground__repl {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  overflow: hidden;
  min-height: 60vh;
}
</style>
