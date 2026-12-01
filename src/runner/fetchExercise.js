// 运行时从 GitHub 抓取 Exercism 题目（说明、起始代码、测试文件）。
// 主源 raw.githubusercontent.com，失败切 jsDelivr 兜底，带超时/重试/会话缓存。

const RAW_BASE = 'https://raw.githubusercontent.com/exercism/javascript/main/exercises/practice'
const CDN_BASE = 'https://cdn.jsdelivr.net/gh/exercism/javascript@main/exercises/practice'
const TIMEOUT_MS = 10000
const MAX_RETRIES = 2

// 会话内缓存（避免同一题重复请求）
const cache = new Map()

// 抓取单道题
// 返回 { ok: true, exercise: { slug, instructions, starter, test, sourceUrl, license } }
//   或 { ok: false, error }
export async function fetchExercise(slug) {
  if (cache.has(slug)) return cache.get(slug)

  const exerciseUrl = `https://github.com/exercism/javascript/tree/main/exercises/practice/${slug}`
  const licenseUrl = 'https://github.com/exercism/javascript/blob/main/LICENSE'

  // 三个文件的相对路径
  const files = {
    instructions: `.docs/instructions.md`,
    starter: `${slug}.js`,
    test: `${slug}.spec.js`,
  }

  let result
  try {
    // 先试主源
    result = await fetchFromBase(RAW_BASE, slug, files)
  } catch {
    // 主源失败，切 jsDelivr
    try {
      result = await fetchFromBase(CDN_BASE, slug, files)
    } catch (err) {
      result = { ok: false, error: `题目加载失败：${err.message}` }
    }
  }

  if (result.ok) {
    result.exercise = {
      slug,
      ...result.files,
      sourceUrl: exerciseUrl,
      license: 'MIT',
      licenseUrl,
    }
    delete result.files
  }

  cache.set(slug, result)
  return result
}

// 从某个 base 抓取三个文件
async function fetchFromBase(base, slug, files) {
  const results = {}
  for (const [key, path] of Object.entries(files)) {
    const url = `${base}/${slug}/${path}`
    results[key] = await fetchTextWithRetry(url)
  }
  return { ok: true, files: results }
}

// 带超时和重试的 fetch
async function fetchTextWithRetry(url) {
  let lastError
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      await new Promise((r) => setTimeout(r, 1000 * 2 ** (attempt - 1)))
    }
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
      const res = await fetch(url, { signal: controller.signal })
      clearTimeout(timer)
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }
      return await res.text()
    } catch (err) {
      lastError = err
    }
  }
  throw lastError
}
