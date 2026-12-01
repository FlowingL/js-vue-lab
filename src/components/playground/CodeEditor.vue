<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import * as monaco from 'monaco-editor/editor/editor.api'
import 'monaco-editor/languages/definitions/javascript/register'
import 'monaco-editor/languages/definitions/html/register'
import 'monaco-editor/languages/definitions/css/register'
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import { useTheme } from '@/composables/useTheme'
import { transform } from '@/runner/transform'

// Monaco 只需 editor.worker（本练习场只做语法高亮，不加载语言服务 worker）
self.MonacoEnvironment = {
  getWorker() {
    return new EditorWorker()
  },
}

const props = defineProps({
  modelValue: { type: String, required: true },
  // 编辑器语言：javascript / html / css（默认 javascript）
  language: { type: String, default: 'javascript' },
  // 语法检查模式：'script'（普通脚本）或 'module'（ESM，允许 import/export）
  syntaxMode: { type: String, default: 'script' },
  // 外部传入的要高亮的运行错误行号（1 基），为空则不高亮
  errorLine: { type: Number, default: null },
})

const emit = defineEmits(['update:modelValue', 'run'])

const { theme } = useTheme()

const container = ref(null)
let editor = null
let errorDecoration = null

onMounted(() => {
  editor = monaco.editor.create(container.value, {
    value: props.modelValue,
    language: props.language,
    theme: theme.value === 'dark' ? 'vs-dark' : 'vs',
    automaticLayout: true,
    minimap: { enabled: false },
    fontSize: 14,
    fontFamily: 'ui-monospace, "Cascadia Code", "SF Mono", Consolas, monospace',
    scrollBeyondLastLine: false,
    tabSize: 2,
  })

  // 内容变化：回传给父组件，并即时做语法检查标红（仅 JS 需要语法检查）
  editor.onDidChangeModelContent(() => {
    const value = editor.getValue()
    emit('update:modelValue', value)
    if (props.language === 'javascript') {
      checkSyntax(value)
    }
  })

  // Ctrl/Cmd + Enter 运行
  editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
    emit('run')
  })
})

// 主题变化时切换 Monaco 主题
watch(theme, (value) => {
  if (editor) {
    monaco.editor.setTheme(value === 'dark' ? 'vs-dark' : 'vs')
  }
})

// 外部 modelValue 变化时同步（如点击「重置」）
watch(
  () => props.modelValue,
  (value) => {
    if (editor && editor.getValue() !== value) {
      editor.setValue(value)
    }
  },
)

// 运行错误行高亮
watch(
  () => props.errorLine,
  (line) => {
    updateErrorDecoration(line)
  },
)

function updateErrorDecoration(line) {
  if (!editor) return
  const decorations = []
  if (line && line >= 1) {
    decorations.push({
      range: new monaco.Range(line, 1, line, 1),
      options: {
        isWholeLine: true,
        className: 'playground-error-line',
        overviewRuler: { color: '#d9534f', position: monaco.editor.OverviewRulerLane.Right },
      },
    })
  }
  errorDecoration = editor.deltaDecorations(errorDecoration || [], decorations)
}

// 语法检查：用 acorn 解析，失败则用 Monaco marker 标红
function checkSyntax(code) {
  if (!editor) return
  const result = transform(code, { sourceType: props.syntaxMode })
  if (result.ok) {
    monaco.editor.setModelMarkers(editor.getModel(), 'js-playground', [])
  } else {
    const { line, column, message } = result.error
    monaco.editor.setModelMarkers(editor.getModel(), 'js-playground', [
      {
        startLineNumber: line,
        startColumn: column + 1,
        endLineNumber: line,
        endColumn: column + 2,
        message,
        severity: monaco.MarkerSeverity.Error,
      },
    ])
  }
}

onBeforeUnmount(() => {
  if (editor) {
    editor.dispose()
    editor = null
  }
})

defineExpose({ checkSyntax })
</script>

<template>
  <div ref="container" class="editor"></div>
</template>

<style scoped>
.editor {
  width: 100%;
  height: 100%;
  min-height: 300px;
}
</style>

<style>
/* 运行错误行的整行高亮（全局样式，因为 Monaco 生成在 shadow DOM 外的 DOM 里） */
.playground-error-line {
  background-color: rgba(217, 83, 79, 0.15);
}
</style>
