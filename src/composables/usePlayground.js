import { ref, reactive, watch } from 'vue'
import { i18n } from '@/i18n'

const STORAGE_KEY = 'js-vue-lab-playground'

// 默认示例代码（按语言）。导出供「带入起始代码」判断用户是否改过代码。
const DEFAULT_JS_BY_LOCALE = {
  zh: `// 在这里写 JavaScript，按 Ctrl + Enter 运行
console.log('你好，练习场！')
console.log(1 + 1)
`,
  en: `// Write JavaScript here, press Ctrl + Enter to run
console.log('Hello, playground!')
console.log(1 + 1)
`,
  es: `// Escribe JavaScript aquí, pulsa Ctrl + Enter para ejecutar
console.log('¡Hola, área de práctica!')
console.log(1 + 1)
`,
}

const DEFAULT_HTML_BY_LOCALE = {
  zh: `<h1>你好</h1>
<button id="btn">点我</button>
`,
  en: `<h1>Hello</h1>
<button id="btn">Click me</button>
`,
  es: `<h1>Hola</h1>
<button id="btn">Haz clic</button>
`,
}

const DEFAULT_CSS = `body {
  font-family: sans-serif;
  padding: 1rem;
}
`

const DEFAULT_JS_WEB_BY_LOCALE = {
  zh: `const btn = document.querySelector('#btn')
let count = 0
btn.addEventListener('click', () => {
  count += 1
  btn.textContent = '点了 ' + count + ' 次'
})
`,
  en: `const btn = document.querySelector('#btn')
let count = 0
btn.addEventListener('click', () => {
  count += 1
  btn.textContent = 'Clicked ' + count + ' times'
})
`,
  es: `const btn = document.querySelector('#btn')
let count = 0
btn.addEventListener('click', () => {
  count += 1
  btn.textContent = 'Clics: ' + count
})
`,
}

// 取当前语言的默认 JS 代码
function defaultJs(locale) {
  return DEFAULT_JS_BY_LOCALE[locale] || DEFAULT_JS_BY_LOCALE.zh
}
function defaultHtml(locale) {
  return DEFAULT_HTML_BY_LOCALE[locale] || DEFAULT_HTML_BY_LOCALE.zh
}
function defaultJsWeb(locale) {
  return DEFAULT_JS_WEB_BY_LOCALE[locale] || DEFAULT_JS_WEB_BY_LOCALE.zh
}

// 兼容导出：中文版作为基准（用于跨语言判断用户是否改过代码时，用当前语言的版本）
export function getDefaultJs() {
  return defaultJs(i18n.global.locale.value)
}

// 从 localStorage 读取上次保存的状态，没有则用默认值
function loadState() {
  const locale = i18n.global.locale.value
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      return {
        mode: data.mode === 'web' ? 'web' : 'js',
        jsCode: typeof data.jsCode === 'string' ? data.jsCode : defaultJs(locale),
        htmlCode: typeof data.htmlCode === 'string' ? data.htmlCode : defaultHtml(locale),
        cssCode: typeof data.cssCode === 'string' ? data.cssCode : DEFAULT_CSS,
        webJsCode: typeof data.webJsCode === 'string' ? data.webJsCode : defaultJsWeb(locale),
      }
    }
  } catch {
    // 解析失败时回退默认
  }
  return {
    mode: 'js',
    jsCode: defaultJs(locale),
    htmlCode: defaultHtml(locale),
    cssCode: DEFAULT_CSS,
    webJsCode: defaultJsWeb(locale),
  }
}

// 练习场状态集中管理：模式、四份代码、控制台输出、错误、运行状态。
export function usePlayground() {
  const initial = loadState()

  const mode = ref(initial.mode) // 'js' | 'web'
  const jsCode = ref(initial.jsCode)
  const htmlCode = ref(initial.htmlCode)
  const cssCode = ref(initial.cssCode)
  const webJsCode = ref(initial.webJsCode)

  const outputs = reactive([]) // 控制台输出列表
  const errors = reactive([]) // 运行错误列表
  const running = ref(false)

  // 防抖保存到 localStorage
  let saveTimer = null
  function scheduleSave() {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            mode: mode.value,
            jsCode: jsCode.value,
            htmlCode: htmlCode.value,
            cssCode: cssCode.value,
            webJsCode: webJsCode.value,
          }),
        )
      } catch {
        // 存储失败时忽略（如隐私模式）
      }
    }, 300)
  }

  watch([mode, jsCode, htmlCode, cssCode, webJsCode], scheduleSave)

  function clearConsole() {
    outputs.splice(0, outputs.length)
    errors.splice(0, errors.length)
  }

  // 重置为默认示例（按当前语言）
  function reset() {
    const locale = i18n.global.locale.value
    jsCode.value = defaultJs(locale)
    htmlCode.value = defaultHtml(locale)
    cssCode.value = DEFAULT_CSS
    webJsCode.value = defaultJsWeb(locale)
    clearConsole()
  }

  // 带入起始代码（切换到纯 JS 模式并清空输出）
  function applyStarterCode(code) {
    jsCode.value = code
    mode.value = 'js'
    clearConsole()
  }

  return {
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
  }
}
