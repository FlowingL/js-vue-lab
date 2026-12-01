// 生成迷你 Jest shim 字符串（自包含，可在沙箱里作为普通脚本运行）。
// 内联 deepEqual 实现 + describe/test/it/xtest/expect 全局定义 + 结果收集。
// 结果由 runner 段执行后通过 postMessage 回传。

import { deepEqual } from './deepEqual.js'

// 结果收集相关全局变量名（shim 和 runner 共用约定）
export const SHIM_GLOBALS = {
  solutionNamespace: '__sol',
  suitesStack: '__suites',
  testsList: '__tests',
}

export function buildTestShim() {
  const deepEqualSrc = deepEqual.toString()

  return [
    'var ' + SHIM_GLOBALS.solutionNamespace + ' = {};',
    'var ' + SHIM_GLOBALS.suitesStack + ' = [];',
    'var ' + SHIM_GLOBALS.testsList + ' = [];',
    '',
    // 内联 deepEqual
    'function __deepEqual(a, b) { return (' + deepEqualSrc + ')(a, b); }',
    '',
    // describe / test 注册
    'function describe(name, fn) {',
    '  ' + SHIM_GLOBALS.suitesStack + '.push(name);',
    '  fn();',
    '  ' + SHIM_GLOBALS.suitesStack + '.pop();',
    '}',
    'function xdescribe(name, fn) { /* 跳过整个套件 */ }',
    'function test(name, fn) {',
    '  const path = ' + SHIM_GLOBALS.suitesStack + '.concat(name).join(" › ");',
    '  ' + SHIM_GLOBALS.testsList + '.push({ name: path, fn, skipped: false });',
    '}',
    'const it = test;',
    'function xtest(name, fn) {',
    '  const path = ' + SHIM_GLOBALS.suitesStack + '.concat(name).join(" › ");',
    '  ' + SHIM_GLOBALS.testsList + '.push({ name: path, fn: null, skipped: true });',
    '}',
    'const xit = xtest;',
    '',
    // expect 与匹配器
    'function expect(actual) {',
    '  return new __Matcher(actual, false);',
    '}',
    'function __Matcher(actual, negated) {',
    '  this.actual = actual;',
    '  this.negated = negated;',
    '}',
    'Object.defineProperty(__Matcher.prototype, "not", {',
    '  get() { return new __Matcher(this.actual, !this.negated); }',
    '});',
    '__Matcher.prototype.__assert = function(condition, matcher, expected) {',
    '  const pass = this.negated ? !condition : condition;',
    '  if (!pass) {',
    '    const err = new Error(this.negated ? matcher + " (not) 断言失败" : matcher + " 断言失败");',
    '    err.__assertion = true;',
    '    err.matcher = matcher;',
    '    err.expected = expected;',
    '    err.received = this.actual;',
    '    throw err;',
    '  }',
    '};',
    '__Matcher.prototype.toBe = function(expected) {',
    '  this.__assert(Object.is(this.actual, expected), "toBe", expected);',
    '};',
    '__Matcher.prototype.toEqual = function(expected) {',
    '  this.__assert(__deepEqual(this.actual, expected), "toEqual", expected);',
    '};',
    '__Matcher.prototype.toBeTruthy = function() {',
    '  this.__assert(!!this.actual, "toBeTruthy", true);',
    '};',
    '__Matcher.prototype.toBeFalsy = function() {',
    '  this.__assert(!this.actual, "toBeFalsy", false);',
    '};',
    '__Matcher.prototype.toBeDefined = function() {',
    '  this.__assert(typeof this.actual !== "undefined", "toBeDefined", undefined);',
    '};',
    '__Matcher.prototype.toBeUndefined = function() {',
    '  this.__assert(typeof this.actual === "undefined", "toBeUndefined", undefined);',
    '};',
    '__Matcher.prototype.toBeNull = function() {',
    '  this.__assert(this.actual === null, "toBeNull", null);',
    '};',
    '__Matcher.prototype.toThrow = function(msg) {',
    '  let threw = false;',
    '  let thrownError = null;',
    '  try { this.actual(); } catch (e) { threw = true; thrownError = e; }',
    '  const matches = !msg || (thrownError && String(thrownError.message).includes(msg));',
    '  this.__assert(threw && matches, "toThrow", msg);',
    '};',
  ].join('\n')
}
