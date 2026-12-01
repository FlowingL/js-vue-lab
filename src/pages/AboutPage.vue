<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

// 关于页：项目介绍、许可证和来源声明链接
const creditsUrl = 'https://github.com/FlowingL/js-vue-lab/blob/main/CREDITS.md'
</script>

<template>
  <div class="container">
    <h1>{{ t('about.title') }}</h1>

    <p>{{ t('about.paragraph1') }}</p>

    <p>{{ t('about.paragraph2') }}</p>

    <h2>{{ t('about.license') }}</h2>
    <p>
      <a
        href="https://github.com/FlowingL/js-vue-lab/blob/main/LICENSE"
        target="_blank"
        rel="noopener noreferrer"
        >MIT</a
      >
    </p>

    <h2>{{ t('about.credits') }}</h2>
    <p>
      <a :href="creditsUrl" target="_blank" rel="noopener noreferrer">CREDITS.md</a>
    </p>
  </div>
</template>
