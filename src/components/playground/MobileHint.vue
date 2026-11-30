<script setup>
// 手机提示：Monaco 官方不支持移动端，检测到手机时显示提示
</script>

<template>
  <div class="mobile-hint">
    <p class="mobile-hint__title">请用电脑打开</p>
    <p class="mobile-hint__text">
      练习场里的代码编辑器在手机上体验不佳，请在电脑浏览器中打开本页面。学习路线等其它内容仍可在手机上正常浏览。
    </p>
  </div>
</template>

<style scoped>
.mobile-hint {
  max-width: 480px;
  margin: 3rem auto;
  text-align: center;
  padding: 2rem 1.5rem;
  background-color: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.mobile-hint__title {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.mobile-hint__text {
  color: var(--color-text-secondary);
  margin: 0;
}
</style>
