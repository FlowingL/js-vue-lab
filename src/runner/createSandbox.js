import { buildSandboxHtml } from './sandbox'

// 创建运行沙箱控制器。
//
// options.container: 放置 iframe 的 DOM 元素（用于网页模式预览，或隐藏的纯 JS 执行容器）
// options.onMessage: 收到沙箱回传消息时的回调 (message) => void
//
// 返回 { run(payload), stop(), destroy() }。
export function createSandbox({ container, onMessage }) {
  let iframe = null
  let runId = 0

  function ensureFrame() {
    if (iframe) return iframe
    iframe = document.createElement('iframe')
    iframe.setAttribute('sandbox', 'allow-scripts')
    iframe.style.width = '100%'
    iframe.style.height = '100%'
    iframe.style.border = 'none'
    container.appendChild(iframe)
    return iframe
  }

  // 监听沙箱回传的消息
  window.addEventListener('message', handleMessage)

  function handleMessage(event) {
    const data = event.data
    if (!data || data.source !== 'js-vue-lab-sandbox') return
    // 只接受来自当前 iframe 的消息
    if (iframe && event.source !== iframe.contentWindow) return
    if (onMessage) onMessage(data)
  }

  // 运行代码：payload 为 { mode:'js', code } 或 { mode:'web', html, css, js }
  function run(payload) {
    const frame = ensureFrame()
    runId += 1
    const { html } = buildSandboxHtml(payload)
    // 用 srcdoc 加载，避免发起网络请求；内容完全本地生成
    frame.srcdoc = html
    return runId
  }

  // 直接运行已拼装好的 HTML（判题沙箱用，跳过 buildSandboxHtml）
  function runWithHtml(html) {
    const frame = ensureFrame()
    runId += 1
    frame.srcdoc = html
    return runId
  }

  // 停止：通知沙箱设置终止标志，并重建 iframe 强制中断
  function stop() {
    if (iframe) {
      try {
        iframe.contentWindow.postMessage({ type: 'stop' }, '*')
      } catch {
        // 忽略
      }
      // 重建 iframe，彻底中断任何仍在执行的代码
      const parent = iframe.parentNode
      if (parent) {
        iframe.remove()
        iframe = null
      }
    }
  }

  function destroy() {
    window.removeEventListener('message', handleMessage)
    if (iframe && iframe.parentNode) {
      iframe.remove()
      iframe = null
    }
  }

  return { run, runWithHtml, stop, destroy }
}
