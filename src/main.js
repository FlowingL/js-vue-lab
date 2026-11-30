import { createApp } from 'vue'

import App from './App.vue'
import router from './router'

// 导入基础样式与设计变量
import './styles/base.css'
import './styles/tokens.css'

createApp(App).use(router).mount('#app')
