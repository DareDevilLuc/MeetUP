import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: HomeView },
    { path: '/lobby', component: () => import('@/views/LobbyView.vue') },
    { path: '/preferences', component: () => import('@/views/PreferencesView.vue') },
    { path: '/results', component: () => import('@/views/ResultsView.vue') },
    { path: '/confirmed', component: () => import('@/views/ConfirmedView.vue') },
  ],
})

export default router
