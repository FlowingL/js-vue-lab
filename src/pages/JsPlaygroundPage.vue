<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import CodeEditor from '@/components/playground/CodeEditor.vue'
import ConsolePanel from '@/components/playground/ConsolePanel.vue'
import ErrorPanel from '@/components/playground/ErrorPanel.vue'
import PreviewFrame from '@/components/playground/PreviewFrame.vue'
import MobileHint from '@/components/playground/MobileHint.vue'
import { usePlayground, getDefaultJs } from '@/composables/usePlayground'
import { consumeStarter, shouldReplace } from '@/composables/useStarterCode'
import StarterCodeBanner from '@/components/roadmap/StarterCodeBanner.vue'
import { createSandbox } from '@/runner/createSandbox'
import { transform } from '@/runner/transform'
import { matchError } from '@/runner/errorMatcher'
import { toEditorLine, buildSandboxHtml } from '@/runner/sandbox'

const { t } = useI18n()

const {
  mode,
  jsCode,
  htmlCode,
  cssCode,
  webJsCode,
  outputs,
  errors,
  running,
  clearConsole,
  reset,
  applyStarterCode,
} = usePlayground()

// 是否手机（检测触摸 + 窄屏）
const isMobile = ref(false)

// 运行错误要传给编辑器高亮的行号
const jsErrorLine = ref(null)
const webJsErrorLine = ref(null)

// 网页模式下当前激活的标签页：html / css / js
const activeTab = ref('html')

// 沙箱容器（隐藏，用于纯 JS 模式执行）
const sandboxContainer = ref(null)

let sandbox = null

// 待确认的起始代码（带入前需用户确认时）
const pendingStarter = ref(null)

onMounted(() => {
  isMobile.value = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

  sandbox = createSandbox({
    container: sandboxContainer.value,
    onMessage: handleSandboxMessage,
  })

  // 消费从路线页带入的起始代码
  handleIncomingStarter()
})

// 处理带入的起始代码：根据当前代码状态决定直接带入还是弹确认
function handleIncomingStarter() {
  const starter = consumeStarter()
  if (!starter || starter.playground !== 'js') return

  const action = shouldReplace(jsCode.value, starter.code, getDefaultJs())
  if (action === 'apply') {
    applyStarterCode(starter.code)
  } else if (action === 'confirm') {
    pendingStarter.value = starter
  }
  // action === 'none' 时不操作
}

// 用户确认替换
function confirmStarter() {
  if (pendingStarter.value) {
    applyStarterCode(pendingStarter.value.code)
  }
  pendingStarter.value = null
}

// 用户取消替换
function cancelStarter() {
  pendingStarter.value = null
}

onBeforeUnmount(() => {
  if (sandbox) sandbox.destroy()
})

// 处理沙箱回传的消息
function handleSandboxMessage(data) {
  switch (data.type) {
    case 'console': {
      const payload = data.payload || {}
      // 用 console 的 level 决定是普通输出还是 error/warn
      const level = payload.level || 'log'
      if (level === 'error') {
        outputs.push({ level: 'error', args: payload.args || [] })
      } else {
        outputs.push({ level, args: payload.args || [] })
      }
      break
    }
    case 'error': {
      const payload = data.payload || {}
      handleRuntimeError(payload)
      break
    }
    case 'unhandledrejection': {
      const payload = data.payload || {}
      const reason = payload.reason || {}
      errors.push({
        name: 'Unhandled Promise Rejection',
        message: reason.preview || String(reason),
        errorId: null,
        mdnSlug: null,
        fallbackKey: 'jsPlayground.unhandledRejection',
        line: null,
      })
      break
    }
    case 'done': {
      running.value = false
      break
    }
    default:
      break
  }
}

// 处理运行时错误，匹配中文说明并换算行号
function handleRuntimeError(payload) {
  const rawName = payload.name || 'Error'
  const rawMessage = payload.message || ''
  const matched = matchError({ name: rawName, message: rawMessage })

  // 行号换算：沙箱行号 → 编辑器行号
  const editorLine = payload.line ? toEditorLine(payload.line, currentJsStartLine) : null

  errors.push({
    name: rawName,
    message: rawMessage,
    errorId: matched ? matched.id : null,
    mdnSlug: matched ? matched.mdnSlug : null,
    fallbackKey: matched ? null : 'errorPanel.runtimeFallback',
    line: editorLine,
  })

  // 高亮出错行
  if (mode.value === 'web') {
    webJsErrorLine.value = editorLine
  } else {
    jsErrorLine.value = editorLine
  }
}

// 当前运行对应的 jsStartLine（由 run 时记录）
let currentJsStartLine = 1

// 运行代码
function run() {
  // 运行前先做语法检查
  const activeCode = mode.value === 'web' ? webJsCode.value : jsCode.value
  const result = transform(activeCode)
  if (!result.ok) {
    // 语法错误：直接展示，不进入沙箱
    const { line, message } = result.error
    const matched = matchError({ name: 'SyntaxError', message })
    errors.splice(0, errors.length)
    errors.push({
      name: 'SyntaxError',
      message,
      errorId: matched ? matched.id : null,
      mdnSlug: matched ? matched.mdnSlug : null,
      fallbackKey: matched ? null : 'errorPanel.syntaxFallback',
      line,
    })
    if (mode.value === 'web') {
      webJsErrorLine.value = line
    } else {
      jsErrorLine.value = line
    }
    return
  }

  // 清空之前的错误和输出
  clearConsole()
  jsErrorLine.value = null
  webJsErrorLine.value = null
  running.value = true

  // 记录 jsStartLine（供行号换算）
  const payload =
    mode.value === 'web'
      ? { mode: 'web', html: htmlCode.value, css: cssCode.value, js: result.code }
      : { mode: 'js', code: result.code }

  // 同步计算当前 jsStartLine
  currentJsStartLine = buildSandboxHtml(payload).jsStartLine

  sandbox.run(payload)
}

// 停止运行
function stop() {
  sandbox.stop()
  running.value = false
}

// 切换模式时清空输出
function switchMode(next) {
  mode.value = next
  clearConsole()
  jsErrorLine.value = null
  webJsErrorLine.value = null
}
</script>

<template>
  <div class="playground container-wide">
    <MobileHint v-if="isMobile" />

    <template v-else>
      <!-- 带入起始代码前的确认条 -->
      <StarterCodeBanner
        v-if="pendingStarter"
        :title="pendingStarter.title"
        @confirm="confirmStarter"
        @cancel="cancelStarter"
      />

      <!-- 模式切换与操作按钮 -->
      <div class="playground__toolbar">
        <div class="playground__modes">
          <button
            type="button"
            class="mode-btn"
            :class="{ 'mode-btn--active': mode === 'js' }"
            @click="switchMode('js')"
          >
            {{ t('jsPlayground.pureJs') }}
          </button>
          <button
            type="button"
            class="mode-btn"
            :class="{ 'mode-btn--active': mode === 'web' }"
            @click="switchMode('web')"
          >
            {{ t('jsPlayground.web') }}
          </button>
        </div>

        <div class="playground__actions">
          <button type="button" class="btn btn--primary" :disabled="running" @click="run">
            {{ t('playground.run') }}
          </button>
          <button type="button" class="btn" :disabled="!running" @click="stop">{{ t('playground.stop') }}</button>
          <button type="button" class="btn" @click="reset">{{ t('playground.reset') }}</button>
          <button type="button" class="btn" @click="clearConsole">{{ t('playground.clearConsole') }}</button>
        </div>
      </div>

      <p class="playground__hint">{{ t('playground.hint') }}</p>

      <!-- 纯 JS 模式 -->
      <div v-if="mode === 'js'" class="playground__body">
        <div class="playground__editor">
          <CodeEditor v-model="jsCode" :error-line="jsErrorLine" @run="run" />
        </div>
        <div class="playground__output">
          <ConsolePanel :outputs="outputs" />
          <ErrorPanel :errors="errors" />
        </div>
      </div>

      <!-- 网页模式 -->
      <div v-else class="playground__body playground__body--web">
        <div class="playground__editor">
          <div class="tab-bar">
            <button
              v-for="tab in ['html', 'css', 'js']"
              :key="tab"
              type="button"
              class="tab"
              :class="{ 'tab--active': activeTab === tab }"
              @click="activeTab = tab"
            >
              {{ tab.toUpperCase() }}
            </button>
          </div>

          <CodeEditor
            v-if="activeTab === 'html'"
            v-model="htmlCode"
            language="html"
          />
          <CodeEditor
            v-else-if="activeTab === 'css'"
            v-model="cssCode"
            language="css"
          />
          <CodeEditor
            v-else
            v-model="webJsCode"
            :error-line="webJsErrorLine"
            language="javascript"
            @run="run"
          />
        </div>

        <div class="playground__output">
          <PreviewFrame :html="htmlCode" :css="cssCode" :js="webJsCode" />
          <details class="playground__console-details">
            <summary>{{ t('playground.consoleTitle') }}</summary>
            <ConsolePanel :outputs="outputs" />
            <ErrorPanel :errors="errors" />
          </details>
        </div>
      </div>

      <!-- 隐藏沙箱容器 -->
      <div ref="sandboxContainer" class="playground__sandbox" aria-hidden="true"></div>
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
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.playground__modes {
  display: flex;
  gap: 0.5rem;
}

.mode-btn {
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  padding: 0.4rem 1rem;
  cursor: pointer;
  color: var(--color-text);
}

.mode-btn--active {
  background-color: var(--color-accent);
  border-color: var(--color-accent);
  color: #fff;
}

.playground__actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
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
}

.btn--primary {
  background-color: var(--color-accent);
  border-color: var(--color-accent);
  color: #fff;
}

.btn--primary:hover {
  background-color: var(--color-accent-hover);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.playground__hint {
  color: var(--color-text-secondary);
  font-size: 0.85rem;
  margin: 0 0 1rem;
}

.playground__body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  min-height: 60vh;
}

.playground__body--web {
  grid-template-columns: 1fr 1fr;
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
  overflow: auto;
  background-color: var(--color-card);
  max-height: 70vh;
}

.tab-bar {
  display: flex;
  border-bottom: 1px solid var(--color-border);
}

.tab {
  flex: 1;
  background: transparent;
  border: none;
  padding: 0.5rem;
  cursor: pointer;
  color: var(--color-text-secondary);
  font-family: ui-monospace, 'Cascadia Code', 'SF Mono', Consolas, monospace;
  font-size: 0.85rem;
}

.tab--active {
  color: var(--color-accent);
  border-bottom: 2px solid var(--color-accent);
}

.playground__console-details summary {
  cursor: pointer;
  padding: 0.5rem 0.75rem;
  color: var(--color-text-secondary);
}

.playground__sandbox {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  visibility: hidden;
}

@media (max-width: 900px) {
  .playground__body,
  .playground__body--web {
    grid-template-columns: 1fr;
  }
}
</style>
