// 从 webfansplz/vuejs-challenges 的 questions 目录生成 src/data/exercises-vue.json
import { load as yamlLoad } from 'js-yaml'
import { fetchJson, fetchText } from './lib/fetch.js'
import { VUE_EXERCISE_URL, VUE_DIR_TO_CHAPTER, vueExerciseId } from './mappings.js'

const TREES_URL =
  'https://api.github.com/repos/webfansplz/vuejs-challenges/git/trees/main?recursive=1'
const RAW_BASE = 'https://raw.githubusercontent.com/webfansplz/vuejs-challenges/main'
const REPO_SHA_URL = 'https://api.github.com/repos/webfansplz/vuejs-challenges/commits/main'

// 从目录名提取数字前缀（用于自然排序）
function numericPrefix(dirname) {
  const match = dirname.match(/^(\d+)/)
  return match ? parseInt(match[1], 10) : Infinity
}

// 获取上游 HEAD commit SHA（失败返回 null）
async function getHeadSha() {
  try {
    const head = await fetchJson(REPO_SHA_URL)
    return head.sha || null
  } catch {
    return null
  }
}

// 读取中文信息（失败返回空对象）
async function getZhInfo(dirname) {
  try {
    return yamlLoad(await fetchText(`${RAW_BASE}/questions/${dirname}/info.zh-CN.yml`))
  } catch {
    return {}
  }
}

export async function generateVueExercises() {
  // 1. 枚举 questions 目录下所有 info.yml，推导目录名
  const tree = await fetchJson(TREES_URL)
  const dirnames = new Set()
  for (const item of tree.tree || []) {
    const match = item.path?.match(/^questions\/([^/]+)\/info\.yml$/)
    if (match) dirnames.add(match[1])
  }

  // 2. 获取上游 SHA
  const sha = await getHeadSha()

  // 3. 逐个目录读取 info.yml + info.zh-CN.yml
  const exercises = []
  for (const dirname of [...dirnames].sort((a, b) => numericPrefix(a) - numericPrefix(b))) {
    const infoYml = yamlLoad(await fetchText(`${RAW_BASE}/questions/${dirname}/info.yml`))
    const zhInfo = await getZhInfo(dirname)

    // 中文标题优先，英文兜底
    const title = zhInfo.title || infoYml.title || dirname
    const titleEn = infoYml.title || dirname
    // tags 可能是标量字符串或数组，统一归一化为数组
    const rawTags = infoYml.tags
    const tags = rawTags == null ? [] : Array.isArray(rawTags) ? rawTags : [String(rawTags)]

    exercises.push({
      id: vueExerciseId(dirname),
      type: 'vue',
      slug: dirname,
      title,
      titleEn,
      difficulty: infoYml.difficulty || null,
      tags,
      chapterIds: VUE_DIR_TO_CHAPTER[dirname] ? [VUE_DIR_TO_CHAPTER[dirname]] : [],
      url: VUE_EXERCISE_URL(dirname),
    })
  }

  return {
    source: {
      repo: 'webfansplz/vuejs-challenges',
      url: 'https://github.com/webfansplz/vuejs-challenges',
      license: 'MIT',
      licenseUrl: 'https://github.com/webfansplz/vuejs-challenges/blob/main/LICENSE',
      sha,
    },
    generatedAt: new Date().toISOString(),
    exercises,
  }
}
