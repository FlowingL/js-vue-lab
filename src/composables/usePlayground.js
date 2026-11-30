import { ref, reactive, watch } from 'vue'

const STORAGE_KEY = 'js-vue-lab-playground'

// 默认示例代码（导出，供「带入起始代码」判断用户是否改过代码）
export const DEFAULT_JS = `// 在这里写 JavaScript，按 Ctrl + Enter 运行
console.log('你好，练习场！')
console.log(1 + 1)
`

const DEFAULT_HTML = `<h1>你好</h1>
<button id="btn">点我</button>
`

const DEFAULT_CSS = `body {
  font-family: sans-serif;
  padding: 1rem;
}
`

const DEFAULT_JS_WEB = `const btn = document.querySelector('#btn')
let count = 0
btn.addEventListener('click', () => {
  count += 1
  btn.textContent = '点了 ' + count + ' 次'
})
`

// 从 localStorage 读取上次保存的状态，没有则用默认值
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      return {
        mode: data.mode === 'web' ? 'web' : 'js',
        jsCode: typeof data.jsCode === 'string' ? data.jsCode : DEFAULT_JS,
        htmlCode: typeof data.htmlCode === 'string' ? data.htmlCode : DEFAULT_HTML,
        cssCode: typeof data.cssCode === 'string' ? data.cssCode : DEFAULT_CSS,
        webJsCode: typeof data.webJsCode === 'string' ? data.webJsCode : DEFAULT_JS_WEB,
      }
    }
  } catch {
    // 解析失败时回退默认
  }
  return {
    mode: 'js',
    jsCode: DEFAULT_JS,
    htmlCode: DEFAULT_HTML,
    cssCode: DEFAULT_CSS,
    webJsCode: DEFAULT_JS_WEB,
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

  // 重置为默认示例
  function reset() {
    jsCode.value = DEFAULT_JS
    htmlCode.value = DEFAULT_HTML
    cssCode.value = DEFAULT_CSS
    webJsCode.value = DEFAULT_JS_WEB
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
