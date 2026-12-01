import { createRouter, createWebHashHistory } from 'vue-router'

// hash 模式：URL 里带 #，避免部署到 GitHub Pages 后刷新出现 404
const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/HomePage.vue'),
  },
  {
    path: '/roadmap',
    name: 'roadmap',
    component: () => import('@/pages/RoadmapPage.vue'),
  },
  {
    path: '/js-playground',
    name: 'js-playground',
    component: () => import('@/pages/JsPlaygroundPage.vue'),
  },
  {
    path: '/vue-playground',
    name: 'vue-playground',
    component: () => import('@/pages/VuePlaygroundPage.vue'),
  },
  {
    path: '/exercises',
    name: 'exercises',
    component: () => import('@/pages/ExercisesPage.vue'),
  },
  {
    path: '/judge/:slug',
    name: 'judge',
    component: () => import('@/pages/JudgePage.vue'),
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('@/pages/AboutPage.vue'),
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    // 切换页面时回到顶部
    return { top: 0 }
  },
})

export default router
