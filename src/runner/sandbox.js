// 生成沙箱 iframe 的 HTML 字符串，并计算用户 JS 代码的起始行号。
//
// 沙箱用 <iframe sandbox="allow-scripts">（不加 allow-same-origin）运行用户代码，
// 通过 postMessage 把 console 输出、错误、Promise 拒绝回传给主页面。
// 因为用户代码前面有一段「前导脚本」，导致用户第 1 行在整份 HTML 里不是第 1 行，
// 所以这里要精确计算 jsStartLine，主页面据此把运行错误行号换算回编辑器行号。

// 前导脚本：钩住 console、捕获错误和未处理 Promise 拒绝，并监听主页面消息。
// 注意：此脚本不能有多余空行，行数必须与 jsStartLine 的计算严格一致。
// 导出供判题沙箱（judgeSandbox.js）复用。
export const PRELUDE = [
  '(()=>{',
  'const send=(type,payload)=>parent.postMessage({source:"js-vue-lab-sandbox",type,payload},"*");',
  '["log","info","warn","error"].forEach((lvl)=>{',
  'const orig=console[lvl];',
  'console[lvl]=function(...args){',
  'orig.apply(console,args);',
  'try{send("console",{level:lvl,args:args.map(a=>snapshot(a))});}catch(e){}',
  '};',
  '});',
  'function snapshot(v,d){d=d||0;',
  'if(v===null)return{kind:"null",preview:"null"};',
  'if(v===undefined)return{kind:"undefined",preview:"undefined"};',
  'const t=typeof v;',
  'if(t==="string")return{kind:"string",value:v,preview:JSON.stringify(v)};',
  'if(t==="number"||t==="boolean")return{kind:t,value:v,preview:String(v)};',
  'if(t==="bigint")return{kind:"bigint",value:String(v),preview:v+"n"};',
  'if(t==="symbol")return{kind:"symbol",value:String(v),preview:String(v)};',
  'if(t==="function")return{kind:"function",preview:"[Function"+(v.name?": "+v.name:"")+"]"};',
  'return so(v,d,new WeakSet());}',
  'function so(o,d,seen){',
  'if(seen.has(o))return{kind:"circular",preview:"[Circular]"};',
  'const isE=o instanceof Error,isA=Array.isArray(o);',
  'let p;try{p=isE?(o.name+": "+o.message):(isA?("Array("+o.length+")"):(o.constructor&&o.constructor.name?o.constructor.name:"Object")+" {}");}catch(e){p=isA?"Array":"Object";}',
  'const r={kind:isE?"error":isA?"array":"object",preview:p};',
  'if(d>=3)return r;',
  'seen.add(o);',
  'if(isE){r.children=[{key:"name",node:snapshot(o.name,d+1)},{key:"message",node:snapshot(o.message,d+1)}];if(typeof o.stack==="string")r.children.push({key:"stack",node:snapshot(o.stack,d+1)});return r;}',
  'const cs=[];let n=0;try{for(const k of Object.keys(o)){if(n>=50)break;let cv;try{cv=o[k];}catch(e){cv=undefined;}cs.push({key:k,node:snapshot(cv,d+1)});n++;}}catch(e){}',
  'r.children=cs;if(n>=50)r.truncated=true;return r;}',
  'window.addEventListener("error",(e)=>{',
  'try{send("error",{name:e.error&&e.error.name||"Error",message:e.message,line:e.lineno,column:e.colno});}catch(x){}',
  '});',
  'window.addEventListener("unhandledrejection",(e)=>{',
  'try{send("unhandledrejection",{reason:snapshot(e.reason)});}catch(x){}',
  '});',
  'window.addEventListener("message",(e)=>{',
  'const d=e.data||{};',
  'if(d.type==="stop"){window.__js_vue_lab_stop=true;}',
  '});',
  'send("ready",{});',
  '})();',
]

// 网页模式：把 CSS 和 HTML 放进 body，再在末尾放一个 script 标签跑 JS。
// 纯 JS 模式：只有一段用户脚本。
export function buildSandboxHtml(payload) {
  if (payload.mode === 'web') {
    const html = payload.html || ''
    const css = payload.css || ''
    const js = payload.js || ''

    const prelude = PRELUDE.join('\n')
    // 计算用户 JS 起始行：
    // 结构是 <!doctype html>\n<html><head><style>...</style></head><body>...HTML...<script>(前导)</script><script>用户JS</script>
    // 用固定骨架逐行拼，jsStartLine 通过数换行得到，保证精确。
    const doc = buildWebDoc(html, css, prelude, js)
    return { html: doc.html, jsStartLine: doc.jsStartLine }
  }

  // 纯 JS 模式
  const prelude = PRELUDE.join('\n')
  const js = payload.code || ''
  // 骨架：前导脚本单独一个 <script>，用户 JS 再一个 <script>
  const before = `<!doctype html>\n<html><head><meta charset="utf-8"></head><body>\n<script>\n${prelude}\n</script>\n<script>\n`
  const jsStartLine = before.split('\n').length // 用户 JS 第 1 行所在的行号（1 基）
  const html = `${before}${js}\n</script>\n</body></html>`
  return { html, jsStartLine }
}

// 网页模式拼装
function buildWebDoc(html, css, prelude, js) {
  const before = `<!doctype html>\n<html><head><meta charset="utf-8">\n<style>\n${css}\n</style>\n</head>\n<body>\n${html}\n<script>\n${prelude}\n</script>\n<script>\n`
  const jsStartLine = before.split('\n').length
  const full = `${before}${js}\n</script>\n</body></html>`
  return { html: full, jsStartLine }
}

// 行号换算：把沙箱回传的行号换算成「相对用户代码第 1 行」的行号。
// 返回 1 基行号；如果小于 1 则返回 1。
export function toEditorLine(line, jsStartLine) {
  const result = line - jsStartLine + 1
  return result < 1 ? 1 : result
}
