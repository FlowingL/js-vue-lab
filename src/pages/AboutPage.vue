<script setup>
// 关于页：项目介绍、许可证和来源声明链接
const creditsUrl = 'https://github.com/FlowingL/js-vue-lab/blob/main/CREDITS.md'
</script>

<template>
  <div class="container">
    <h1>关于本项目</h1>

    <p>
      js-vue-lab 是一个开源、纯静态的中文前端学习网站，帮助已经学过 HTML/CSS、JavaScript
      基础还比较薄弱的人，系统学习 <strong>JavaScript</strong> 和 <strong>Vue 3</strong>。
    </p>

    <p>
      网站只做这两件事：提供按顺序排列的学习路线，以及可以在浏览器里直接动手的练习场。所有学习进度都保存在你自己的浏览器里，不需要注册账号。
    </p>

    <h2>许可证</h2>
    <p>
      本项目采用
      <a
        href="https://github.com/FlowingL/js-vue-lab/blob/main/LICENSE"
        target="_blank"
        rel="noopener noreferrer"
        >MIT 许可证</a
      >。
    </p>

    <h2>来源声明</h2>
    <p>
      本项目不复制任何外部教程或题目的内容，只提供链接。完整的文献来源与技术来源见
      <a :href="creditsUrl" target="_blank" rel="noopener noreferrer">CREDITS.md</a>。
    </p>
  </div>
</template>
