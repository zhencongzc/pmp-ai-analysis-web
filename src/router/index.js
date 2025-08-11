import Vue from 'vue';
import Router from 'vue-router';
import LabelDataList from '../views/LabelDataList.vue';
import CtAnalysisList from '../views/CtAnalysisList.vue';
import PatientList from '../views/PatientList.vue';
import Login from '../views/Login.vue';

Vue.use(Router);

const router = new Router({
  mode: 'history',
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: Login,
      meta: { title: '登录', requiresAuth: false }
    },
    {
      path: '/',
      name: 'CtAnalysisList',
      component: CtAnalysisList,
      meta: { title: 'CT分析列表', requiresAuth: true }
    },
    {
      path: '/patient',
      name: 'PatientList',
      component: PatientList,
      meta: { title: '病患管理', requiresAuth: true }
    },
    {
      path: '/label-data',
      name: 'LabelDataList',
      component: LabelDataList,
      meta: { title: '标注数据', requiresAuth: true }
    }
  ]
});

// 全局前置守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title || 'PMP智能辅助诊断系统';
  
  // 检查该路由是否需要登录权限
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
  const token = localStorage.getItem('token');
  
  if (requiresAuth && !token) {
    // 需要登录但未登录，重定向到登录页
    next('/login');
  } else if (to.path === '/login' && token) {
    // 已登录但访问登录页，重定向到首页
    next('/');
  } else {
    // 正常导航
    next();
  }
});

export default router;