// 练习题生成脚本的映射表与规则。
// 纯数据/纯函数，无网络依赖，可被单测直接测试。

// JS（Exercism）知识点 → roadmap 章节 id
// concept 键是 Exercism 的英文概念 slug，值是对应的学习路线章节 id（null 表示未归类）
export const JS_CONCEPT_TO_CHAPTER = {
  'arithmetic-operators': 'js-basics-operators',
  basics: 'js-basics-intro',
  booleans: 'js-basics-types',
  'null-undefined': 'js-basics-types',
  'type-checking': 'js-basics-types',
  comparison: 'js-basics-comparison',
  conditionals: 'js-basics-ifelse',
  'conditionals-switch': 'js-basics-switch',
  'conditionals-ternary': 'js-basics-ifelse',
  'for-loops': 'js-basics-while-for',
  'while-loops': 'js-basics-while-for',
  'increment-decrement': 'js-basics-operators',
  functions: 'js-basics-function-basics',
  'arrow-functions': 'js-basics-arrow-functions-basics',
  'type-conversion': 'js-basics-type-conversions',
  callbacks: 'async-modules-callbacks',
  arrays: 'data-types-array',
  'array-loops': 'data-types-iterable',
  'array-transformations': 'data-types-array-methods',
  'array-analysis': 'data-types-array-methods',
  'array-destructuring': 'data-types-destructuring-assignment',
  'object-destructuring': 'data-types-destructuring-assignment',
  numbers: 'data-types-number',
  strings: 'data-types-string',
  'template-strings': 'data-types-string',
  dates: 'data-types-date',
  sets: 'data-types-map-set',
  objects: 'objects-object',
  closures: 'functions-closure',
  recursion: 'functions-recursion',
  'rest-and-spread': 'functions-rest-parameters-spread',
  promises: 'async-modules-promise-basics',
  errors: 'classes-errors-try-catch',
  classes: 'classes-errors-class',
  inheritance: 'classes-errors-class-inheritance',
  'regular-expressions': null,
  randomness: null,
}

// Vue（vuejs-challenges）题目目录名 → roadmap 章节 id
// 逐题核对，按目录数字前缀（含 issue 编号）映射
export const VUE_DIR_TO_CHAPTER = {
  '1-hello-word': 'vue-basics-introduction',
  '2-ref-family': 'vue-basics-reactivity-fundamentals',
  '3-losing-reactivity': 'vue-basics-reactivity-fundamentals',
  '4-writable-computed': 'vue-basics-computed',
  '5-watch-family': 'vue-basics-watchers',
  '6-shallow-ref': 'vue-basics-reactivity-fundamentals',
  '7-raw-api': 'vue-basics-reactivity-fundamentals',
  '8-effect-scope': 'vue-basics-reactivity-fundamentals',
  '9-dependency-injection': 'vue-components-provide-inject',
  '10-lifecycle': 'vue-basics-lifecycle',
  '11-next-dom-update': 'vue-basics-lifecycle',
  '12-optimize-perf-directive': 'vue-basics-conditional',
  '13-dom-portal': 'vue-components-slots',
  '14-dynamic-css-values': 'vue-basics-class-and-style',
  '15-useToggle': 'vue-components-composables',
  '16-until': 'vue-components-composables',
  '17-useCounter': 'vue-components-composables',
  '18-useLocalStorage': 'vue-components-composables',
  '19-v-focus': 'vue-basics-template-refs',
  '20-v-debounce-click': 'vue-basics-event-handling',
  '21-functional-component': 'vue-components-async',
  '208-tree-component': 'vue-components-slots',
  '218-h-render-function': 'vue-tooling-sfc',
  '22-custom-element': 'vue-components-registration',
  '23-custom-ref': 'vue-basics-reactivity-fundamentals',
  '232-key-modifiers': 'vue-basics-event-handling',
  '24-v-active-style': 'vue-basics-class-and-style',
  '243-prevent-event-propagation': 'vue-basics-event-handling',
  '25-useMouse': 'vue-components-composables',
  '26-v-model': 'vue-components-v-model',
  '27-global-css': 'vue-tooling-sfc',
  '305-capitalize': 'vue-components-composables',
  '323-prop-validation': 'vue-components-props',
}

// 链接模板
export const JS_EXERCISE_URL = (slug) => `https://exercism.org/tracks/javascript/exercises/${slug}`
export const VUE_EXERCISE_URL = (dirname) =>
  `https://github.com/webfansplz/vuejs-challenges/blob/main/questions/${dirname}/README.zh-CN.md`

// id 规则
export const jsExerciseId = (slug) => `js-${slug}`
export const vueExerciseId = (dirname) => `vue-${dirname}`

// Vue 难度中文映射
export const VUE_DIFFICULTY_CN = {
  warm: '热身',
  easy: '简单',
  medium: '中等',
  hard: '困难',
}

// 把一组知识点映射为章节 id 列表（去重、去 null）
export function conceptsToChapterIds(concepts) {
  const ids = new Set()
  for (const concept of concepts || []) {
    const chapterId = JS_CONCEPT_TO_CHAPTER[concept]
    if (chapterId) ids.add(chapterId)
  }
  return [...ids]
}
