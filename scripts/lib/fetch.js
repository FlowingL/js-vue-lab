// 带 User-Agent、超时和重试的 fetch 封装，用于生成脚本从 GitHub 获取数据。

const USER_AGENT = 'js-vue-lab-exercises-generator'
const TIMEOUT_MS = 10000
const MAX_RETRIES = 2

export async function fetchText(url, { timeout = TIMEOUT_MS, retries = MAX_RETRIES } = {}) {
  let lastError
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) {
      // 指数退避
      await new Promise((r) => setTimeout(r, 1000 * 2 ** (attempt - 1)))
    }
    try {
      const res = await fetchWithTimeout(url, timeout)
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`)
      }
      return await res.text()
    } catch (err) {
      lastError = err
    }
  }
  throw lastError
}

export async function fetchJson(url, options = {}) {
  const text = await fetchText(url, options)
  return JSON.parse(text)
}

function fetchWithTimeout(url, timeout) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  return fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: controller.signal,
  }).finally(() => clearTimeout(timer))
}
