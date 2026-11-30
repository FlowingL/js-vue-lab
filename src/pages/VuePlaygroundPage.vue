<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { Sandbox, useStore } from '@vue/repl'
import CodeMirror from '@vue/repl/codemirror-editor'
import MobileHint from '@/components/playground/MobileHint.vue'
import StarterCodeBanner from '@/components/roadmap/StarterCodeBanner.vue'
import VueErrorPanel from '@/components/playground/VueErrorPanel.vue'
import { consumeStarter, shouldReplace } from '@/composables/useStarterCode'
import {
  VUE_VERSION,
  DEFAULT_VUE_SFC,
  loadVueHash,
  saveVueHash,
} from '@/composables/useVuePlayground'
import { useTheme } from '@/composables/useTheme'

const { theme } = useTheme()

// 是否手机（复用 JS 练习场的提示逻辑）
const isMobile = ref(false)

// 待确认的起始代码
const pendingStarter = ref(null)

// 用固定版本 + 计数器默认模板创建 store；第二个参数传之前保存的 hash
const store = useStore(
  {
    vueVersion: ref(VUE_VERSION),
    template: { welcomeSFC: DEFAULT_VUE_SFC },
  },
  loadVueHash(),
)

// 兜底：防止序列化 hash 里的 _version 覆盖固定版本
store.vueVersion = VUE_VERSION

// 建立自动编译监听（activeFile.code 变化 → 编译 → store.errors）
store.init()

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

// 编辑器内容变化时写回 activeFile，触发重新编译
function onCodeChange(code) {
  if (store.activeFile) {
    store.activeFile.code = code
  }
}

// 重置为默认计数器
async function reset() {
  await store.setFiles({ 'App.vue': DEFAULT_VUE_SFC })
}

onMounted(() => {
  isMobile.value = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
  handleIncomingStarter()
})

onBeforeUnmount(() => {
  clearTimeout(saveTimer)
})

// 处理从学习路线带入的起始代码
async function handleIncomingStarter() {
  const starter = consumeStarter()
  if (!starter || starter.playground !== 'vue') return

  const current = store.getFiles()['App.vue'] || ''
  const action = shouldReplace(current, starter.code, DEFAULT_VUE_SFC)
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
        <span class="playground__version">Vue {{ store.vueVersion }}</span>
        <div class="playground__actions">
          <button type="button" class="btn" @click="reset">重置</button>
        </div>
      </div>

      <!-- 主体：左编辑器 + 右预览/错误 -->
      <div class="playground__body">
        <div class="playground__editor">
          <CodeMirror
            :value="store.activeFile.code"
            :filename="store.activeFile.filename"
            @change="onCodeChange"
          />
        </div>
        <div class="playground__output">
          <Sandbox
            :store="store"
            :theme="theme === 'dark' ? 'dark' : 'light'"
            :auto-store-init="false"
            :preview-options="{ showRuntimeError: true }"
          />
          <VueErrorPanel :errors="store.errors" />
        </div>
      </div>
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

.playground__body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  min-height: 60vh;
}

.playground__editor {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.playground__output {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  overflow: hidden;
  background-color: var(--color-card);
  display: flex;
  flex-direction: column;
  min-height: 400px;
}

/* Sandbox 预览区占满剩余高度 */
.playground__output :deep(iframe) {
  width: 100%;
  flex: 1;
  border: none;
  background-color: #fff;
}

@media (max-width: 900px) {
  .playground__body {
    grid-template-columns: 1fr;
  }
}
</style>
