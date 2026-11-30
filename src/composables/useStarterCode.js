// 起始代码的跨页一次性交接（模块级单例）。
// 路线页调用 setStarter() 后跳转到对应练习场，练习场 onMounted 时 consumeStarter() 读取并清空。
// 因为是内存态，刷新页面后自动清空，天然避免重复触发。

let pending = null // { chapterId, title, code, playground: 'js' | 'vue' }

// 设置待带入的起始代码（路线页调用）
export function setStarter(payload) {
  pending = payload
}

// 消费起始代码（练习场调用，只消费一次）
export function consumeStarter() {
  const value = pending
  pending = null
  return value
}

// 判断「带入代码」应采取的动作：
// - 'apply'   当前代码为空或等于默认代码，可直接带入
// - 'none'    当前代码已经等于起始代码，无需操作
// - 'confirm' 当前代码是用户自己的代码，需要弹确认
export function shouldReplace(current, starter, defaultCode) {
  const cur = (current || '').trim()
  const def = (defaultCode || '').trim()
  const start = (starter || '').trim()

  if (cur === '' || cur === def) return 'apply'
  if (cur === start) return 'none'
  return 'confirm'
}
