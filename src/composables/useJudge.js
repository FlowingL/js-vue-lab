// 判题状态编排：抓取题目 → 转译 → 运行 → 收集结果。
import { ref } from 'vue'
import { fetchExercise } from '@/runner/fetchExercise'
import { transformSolution, transformTest } from '@/runner/module'
import { transform } from '@/runner/transform'
import { buildJudgeSandboxHtml, toJudgeLine } from '@/runner/judgeSandbox'
import { createSandbox } from '@/runner/createSandbox'
import { matchError } from '@/runner/errorMatcher'
import judgeExercises from '@/data/judge-exercises.json'

// 匹配器 → 中文提示
const MATCHER_HINTS = {
  toBe: '实际值与期望值不严格相等（===）。',
  toEqual: '实际值与期望值不相等，请检查返回值和对象/数组内容是否一致。',
  toBeTruthy: '实际值不是「真值」（truthy）。',
  toBeFalsy: '实际值不是「假值」（falsy）。',
  toBeDefined: '实际值是 undefined。',
  toBeUndefined: '实际值不是 undefined。',
  toBeNull: '实际值不是 null。',
  toThrow: '函数没有按预期抛出错误，或抛出的错误信息不匹配。',
}

// 判断某题是否可站内判题
export function isJudgeable(slug) {
  return judgeExercises.exercises.some((e) => e.slug === slug)
}

export function useJudge(slug) {
  const storageKey = `js-vue-lab-judge-${slug}`

  // 状态
  const loading = ref(false)
  const loadError = ref('')
  const instructions = ref('')
  const starter = ref('')
  const testCode = ref('') // 测试代码（隐藏，不展示给用户编辑）
  const solutionCode = ref('')
  const results = ref([])
  const summary = ref(null)
  const running = ref(false)
  const solutionErrorLine = ref(null)
  const outputs = ref([]) // 控制台输出

  let sandbox = null
  let sandboxContainer = null
  let lineMap = null

  // 从 localStorage 恢复用户已写的解答，否则用起始代码
  function restoreOrStarter() {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) return saved
    } catch {
      // 忽略
    }
    return starter.value
  }

  // 加载题目
  async function load(container) {
    sandboxContainer = container
    loading.value = true
    loadError.value = ''

    const result = await fetchExercise(slug)
    if (!result.ok) {
      loading.value = false
      loadError.value = result.error
      return false
    }

    instructions.value = result.exercise.instructions
    starter.value = result.exercise.starter
    testCode.value = result.exercise.test
    solutionCode.value = restoreOrStarter()

    loading.value = false
    return true
  }

  // 初始化沙箱（load 成功后调用）
  function initSandbox() {
    sandbox = createSandbox({
      container: sandboxContainer,
      onMessage: handleMessage,
    })
  }

  function handleMessage(data) {
    switch (data.type) {
      case 'testResults': {
        summary.value = data.payload.summary
        results.value = data.payload.results
        running.value = false
        break
      }
      case 'console': {
        const payload = data.payload || {}
        outputs.value.push({ level: payload.level || 'log', args: payload.args || [] })
        break
      }
      case 'error': {
        const payload = data.payload || {}
        const seg = toJudgeLine(payload.line, lineMap)
        if (seg.segment === 'solution') {
          solutionErrorLine.value = seg.line
        }
        break
      }
      default:
        break
    }
  }

  // 运行判题
  function run() {
    // 1. 转译解答
    const solResult = transformSolution(solutionCode.value)
    if (!solResult.ok) {
      solutionErrorLine.value = 1
      return
    }
    // 2. 转译测试
    const testResult = transformTest(testCode.value)
    if (!testResult.ok) {
      return
    }
    // 3. 死循环保护
    const solGuarded = transform(solResult.code)
    const testGuarded = transform(testResult.code)
    if (!solGuarded.ok || !testGuarded.ok) {
      if (!solGuarded.ok) {
        solutionErrorLine.value = solGuarded.error.line || 1
      }
      return
    }

    // 4. 拼装并运行
    const { html, solutionStartLine, testStartLine } = buildJudgeSandboxHtml({
      solutionCode: solGuarded.code,
      testCode: testGuarded.code,
    })
    lineMap = { solutionStartLine, testStartLine }

    results.value = []
    summary.value = null
    solutionErrorLine.value = null
    outputs.value = []
    running.value = true

    sandbox.runWithHtml(html)
  }

  // 停止
  function stop() {
    sandbox.stop()
    running.value = false
  }

  // 重置为起始代码
  function reset() {
    solutionCode.value = starter.value
    results.value = []
    summary.value = null
    solutionErrorLine.value = null
    outputs.value = []
  }

  // 保存解答到 localStorage（watch 由调用方处理，或这里暴露 save）
  function saveSolution() {
    try {
      localStorage.setItem(storageKey, solutionCode.value)
    } catch {
      // 忽略
    }
  }

  function destroy() {
    if (sandbox) sandbox.destroy()
  }

  // 中文提示
  function hintFor(result) {
    if (result.kind === 'assertion' && result.matcher) {
      return MATCHER_HINTS[result.matcher] || '断言未通过。'
    }
    if (result.kind === 'error') {
      const matched = matchError({ name: result.name || 'Error', message: result.message || '' })
      return matched ? matched.description : '代码运行时出错，请检查函数实现。'
    }
    return ''
  }

  return {
    loading,
    loadError,
    instructions,
    starter,
    solutionCode,
    results,
    summary,
    running,
    solutionErrorLine,
    outputs,
    load,
    initSandbox,
    run,
    stop,
    reset,
    saveSolution,
    destroy,
    hintFor,
    isDone: () => summary.value && summary.value.failed === 0 && summary.value.passed > 0,
  }
}

// 供模板使用：题目名
export function judgeExerciseName(slug) {
  const found = judgeExercises.exercises.find((e) => e.slug === slug)
  return found ? found.name : slug
}
