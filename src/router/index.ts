import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/Login.vue'),
      meta: { guest: true }
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/Register.vue'),
      meta: { guest: true }
    },
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/Home.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/docs',
      name: 'docs',
      component: () => import('@/views/DocList.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/docs/create',
      name: 'doc-create',
      component: () => import('@/views/DocEditor.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/docs/:id',
      name: 'doc-detail',
      component: () => import('@/views/DocDetail.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/docs/:id/edit',
      name: 'doc-edit',
      component: () => import('@/views/DocEditor.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/users',
      name: 'users',
      component: () => import('@/views/UserList.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/vectors',
      name: 'vectors',
      component: () => import('@/views/VectorList.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/chat-history',
      name: 'chat-history',
      component: () => import('@/views/ChatHistory.vue'),
      meta: { requiresAuth: true }
    }
  ]
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login');
  } else if (to.meta.guest && authStore.isAuthenticated) {
    next('/');
  } else {
    next();
  }
});

export default router;
