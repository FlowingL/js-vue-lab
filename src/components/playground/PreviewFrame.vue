<script setup>
import { ref, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  html: { type: String, default: '' },
  css: { type: String, default: '' },
  js: { type: String, default: '' },
})

const frameRef = ref(null)
const frameKey = ref(0) // 用于强制刷新预览

// 拼装 srcdoc：CSS 放 head，HTML 放 body，JS 放末尾。
// 注意：字符串里的 <script> 闭合标签拆开写，避免被 Vue 编译器误判为模板结束标签。
const closeScript = '<' + '/script>'
const openScript = '<' + 'script>'
const srcdoc = computed(() => {
  const safeHtml = props.html || ''
  const safeCss = props.css || ''
  const safeJs = props.js || ''
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>${safeCss}</style>
</head>
<body>
${safeHtml}
${openScript}${safeJs}${closeScript}
</body>
</html>`
})

// 三份代码变化时，防抖刷新预览
let timer = null
watch([() => props.html, () => props.css, () => props.js], () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (frameRef.value) {
      frameRef.value.srcdoc = srcdoc.value
    }
  }, 300)
})

function refresh() {
  frameKey.value += 1
}
</script>

<template>
  <div class="preview">
    <div class="preview__bar">
      <span class="preview__title">{{ t('preview.title') }}</span>
      <button type="button" class="preview__refresh" @click="refresh">{{ t('preview.refresh') }}</button>
    </div>
    <iframe
      :key="frameKey"
      ref="frameRef"
      class="preview__frame"
      :srcdoc="srcdoc"
      sandbox="allow-scripts"
      :title="t('preview.frameTitle')"
    ></iframe>
  </div>
</template>

<style scoped>
.preview {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.preview__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--color-border);
}

.preview__title {
  color: var(--color-text-secondary);
  font-size: 0.85rem;
}

.preview__refresh {
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  padding: 0.25rem 0.75rem;
  cursor: pointer;
  color: var(--color-text);
}

.preview__refresh:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.preview__frame {
  flex: 1;
  width: 100%;
  border: none;
  background-color: #fff;
}
</style>
