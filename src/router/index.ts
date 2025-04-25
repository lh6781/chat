import { createRouter, createWebHistory } from 'vue-router';
import Index from '../views/index.vue';
import Login from '../views/login.vue';
import Editor from '../views/Editor.vue';

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: Login },
  { path: '/index', component: Index },
  { path: '/editor', component: Editor },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

export default router;
