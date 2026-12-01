// 从 exercism/javascript 的 config.json 生成 src/data/exercises-js.json
import { fetchJson } from './lib/fetch.js'
import {
  JS_EXERCISE_URL,
  jsExerciseId,
  conceptsToChapterIds,
} from './mappings.js'

const CONFIG_URL = 'https://raw.githubusercontent.com/exercism/javascript/main/config.json'
const REPO_SHA_URL = 'https://api.github.com/repos/exercism/javascript/commits/main'

// 获取上游 HEAD commit SHA（失败返回 null）
async function getHeadSha() {
  try {
    const head = await fetchJson(REPO_SHA_URL)
    return head.sha || null
  } catch {
    return null
  }
}

export async function generateJsExercises() {
  const config = await fetchJson(CONFIG_URL)

  // 获取上游 HEAD commit SHA（用于溯源）
  const sha = await getHeadSha()

  const exercises = []
  const { concept = [], practice = [] } = config.exercises || {}

  // concept 题
  for (const ex of concept) {
    if (ex.status === 'deprecated') continue
    exercises.push({
      id: jsExerciseId(ex.slug),
      type: 'concept',
      slug: ex.slug,
      name: ex.name,
      concepts: ex.concepts || [],
      difficulty: null,
      chapterIds: conceptsToChapterIds(ex.concepts),
      url: JS_EXERCISE_URL(ex.slug),
    })
  }

  // practice 题
  for (const ex of practice) {
    if (ex.status === 'deprecated') continue
    // 知识点：practices 优先，topics 补充
    const concepts = [...(ex.practices || []), ...(ex.topics || [])]
    const uniqueConcepts = [...new Set(concepts)]
    exercises.push({
      id: jsExerciseId(ex.slug),
      type: 'practice',
      slug: ex.slug,
      name: ex.name,
      concepts: uniqueConcepts,
      difficulty: typeof ex.difficulty === 'number' ? ex.difficulty : null,
      chapterIds: conceptsToChapterIds(uniqueConcepts),
      url: JS_EXERCISE_URL(ex.slug),
    })
  }

  // 固定排序：按 slug 字母序
  exercises.sort((a, b) => a.slug.localeCompare(b.slug))

  return {
    source: {
      repo: 'exercism/javascript',
      url: 'https://github.com/exercism/javascript',
      license: 'MIT',
      licenseUrl: 'https://github.com/exercism/javascript/blob/main/LICENSE',
      sha,
    },
    generatedAt: new Date().toISOString(),
    exercises,
  }
}
