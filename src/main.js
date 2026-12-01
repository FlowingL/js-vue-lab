import { createApp } from 'vue'

import App from './App.vue'
import router from './router'
import i18n from './i18n'
import './i18n/useLocale'

// 导入基础样式与设计变量
import './styles/base.css'
import './styles/tokens.css'

createApp(App).use(router).use(i18n).mount('#app')
