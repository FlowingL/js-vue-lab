// 生成练习题数据入口。
// 用法：
//   node scripts/generate-exercises.js          # 生成（覆盖写入）
//   node scripts/generate-exercises.js --check  # 校验模式：比对除 generatedAt 外是否一致
import { writeFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { generateJsExercises } from './generate-js-exercises.js'
import { generateVueExercises } from './generate-vue-exercises.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = resolve(__dirname, '../src/data')
const JS_PATH = resolve(DATA_DIR, 'exercises-js.json')
const VUE_PATH = resolve(DATA_DIR, 'exercises-vue.json')

const isCheck = process.argv.includes('--check')

// 去掉 generatedAt 后序列化，用于幂等比对
function stableStringify(data) {
  const copy = JSON.parse(JSON.stringify(data))
  delete copy.generatedAt
  return JSON.stringify(copy, null, 2) + '\n'
}

async function main() {
  const [jsData, vueData] = await Promise.all([generateJsExercises(), generateVueExercises()])

  if (isCheck) {
    let failed = false
    for (const [path, data, label] of [
      [JS_PATH, jsData, 'JS'],
      [VUE_PATH, vueData, 'Vue'],
    ]) {
      let existing
      try {
        existing = JSON.parse(readFileSync(path, 'utf8'))
      } catch {
        console.error(`[check] ${label} 数据文件不存在：${path}`)
        failed = true
        continue
      }
      if (stableStringify(existing) !== stableStringify(data)) {
        console.error(`[check] ${label} 数据不一致（除 generatedAt 外）`)
        failed = true
      } else {
        console.log(`[check] ${label} 数据一致`)
      }
    }
    if (failed) process.exit(1)
    return
  }

  writeFileSync(JS_PATH, JSON.stringify(jsData, null, 2) + '\n', 'utf8')
  writeFileSync(VUE_PATH, JSON.stringify(vueData, null, 2) + '\n', 'utf8')

  console.log(`[generate] JS 题库：${jsData.exercises.length} 题 → ${JS_PATH}`)
  console.log(`[generate] Vue 题库：${vueData.exercises.length} 题 → ${VUE_PATH}`)
}

main().catch((err) => {
  console.error('[generate] 失败：', err.message)
  process.exit(1)
})
