import { createRouter, createWebHistory } from 'vue-router'
import MainMenu from '../components/MainMenu.vue'
import QuizPage from '../components/QuizPage.vue'
import MaterialPage from '../components/MaterialPage.vue'
import AdminLogin from '../components/AdminLogin.vue'
import AdminDashboard from '../components/AdminDashboard.vue'

const routes = [
    // ── Student / Public ───────────────────────────────────
    { path: '/', name: 'home', component: MainMenu },
    { path: '/materi', name: 'materi', component: MaterialPage },
    { path: '/quiz', name: 'quiz', component: QuizPage },

    // ── Admin ──────────────────────────────────────────────
    {
        path: '/admin/login',
        name: 'admin-login',
        component: AdminLogin,
        // Redirect already-logged-in users away from login page
        beforeEnter: (_to, _from, next) => {
            localStorage.getItem('lms_token') ? next('/admin/dashboard') : next()
        },
    },
    {
        path: '/admin/dashboard',
        name: 'admin-dashboard',
        component: AdminDashboard,
        meta: { requiresAuth: true },
    },
]

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
})

// ── Global navigation guard ────────────────────────────────
// Redirect to login if a protected route is accessed without a token.
router.beforeEach((to, _from, next) => {
    if (to.meta.requiresAuth && !localStorage.getItem('lms_token')) {
        next({ name: 'admin-login' })
    } else {
        next()
    }
})

export default router
